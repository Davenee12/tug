//! Finding and pairing an iPhone: device discovery, custom pairing with the PIN dialog, choosing and forgetting a device.

use std::sync::atomic::{AtomicU64, Ordering};

use super::link::resolve_le_device;
use super::*;
use crate::device_kind;
use crate::state::DeviceKind;

pub(super) const PROP_LE_APPEARANCE: &str = "System.Devices.Aep.Bluetooth.Le.Appearance";
pub(super) const PROP_COD_MAJOR: &str = "System.Devices.Aep.Bluetooth.Cod.Major";

impl Actor {
    pub(super) fn start_discovery(&mut self) -> windows::core::Result<()> {
        if !self.watchers.is_empty() {
            self.emit_discovered();
            return Ok(());
        }
        self.discovered.clear();
        for transport in [Transport::Le, Transport::Classic] {
            let watcher = self.build_watcher(transport)?;
            watcher.Start()?;
            self.watchers.push((transport, watcher));
        }
        Ok(())
    }

    /// Build (but don't start) a device watcher for one transport, wired to feed the actor's event
    /// channel. Shared by `start_discovery` and `rescan_classic`.
    ///
    /// No IsPaired filter on Classic: a freshly-forgotten iPhone sitting on Settings › Bluetooth is
    /// discoverable over Classic inquiry with its real name (CoD major = phone), but unpaired.
    /// Filtering to paired-only hid it, so the wizard only ever saw already-paired accessories
    /// (AirPods, Echo) and the anonymous LE adverts. Let both paired and unpaired Classic devices
    /// through; device_kind keeps non-phones out of the phone offer.
    fn build_watcher(&self, transport: Transport) -> windows::core::Result<DeviceWatcher> {
        let (aqs, kind_prop) = match transport {
            Transport::Le => (
                format!("System.Devices.Aep.ProtocolId:=\"{AEP_PROTOCOL_LE}\""),
                PROP_LE_APPEARANCE,
            ),
            Transport::Classic => (
                format!("System.Devices.Aep.ProtocolId:=\"{AEP_PROTOCOL_CLASSIC}\""),
                PROP_COD_MAJOR,
            ),
        };
        let create = |extra: &[&str]| {
            let mut props = vec![
                HSTRING::from(PROP_IS_CONNECTED),
                HSTRING::from("System.Devices.Aep.IsPaired"),
            ];
            props.extend(extra.iter().map(|p| HSTRING::from(*p)));
            DeviceInformation::CreateWatcherWithKindAqsFilterAndAdditionalProperties(
                &HSTRING::from(aqs.as_str()),
                &IIterable::<HSTRING>::from(props),
                DeviceInformationKind::AssociationEndpoint,
            )
        };
        // The kind property is a nicety: if this Windows build rejects it, discover without it.
        let watcher = create(&[kind_prop]).or_else(|e| {
            log::warn!("discovery without {kind_prop}: {}", e.message());
            create(&[])
        })?;
        let tx = self.tx.clone();
        watcher.Added(&TypedEventHandler::<DeviceWatcher, DeviceInformation>::new(
            move |_, info| {
                if let Some(info) = info.as_ref() {
                    let _ = tx.send(Event::DeviceAdded(info.clone(), transport));
                }
                Ok(())
            },
        ))?;
        let tx = self.tx.clone();
        watcher.Updated(&TypedEventHandler::<DeviceWatcher, DeviceInformationUpdate>::new(
            move |_, u| {
                if let Some(u) = u.as_ref() {
                    let _ = tx.send(Event::DeviceUpdated(u.clone()));
                }
                Ok(())
            },
        ))?;
        let tx = self.tx.clone();
        watcher.Removed(&TypedEventHandler::<DeviceWatcher, DeviceInformationUpdate>::new(
            move |_, u| {
                if let Some(id) = u.as_ref().and_then(|u| u.Id().ok()) {
                    let _ = tx.send(Event::DeviceRemoved(id.to_string()));
                }
                Ok(())
            },
        ))?;
        Ok(watcher)
    }

    /// Restart just the Classic watcher so Windows runs a fresh inquiry: an unpaired-Classic AEP
    /// watcher inquires once when it starts and never again, so an iPhone made discoverable after
    /// scanning began would otherwise never appear. The LE watcher and the rows already discovered
    /// are left untouched (ids stay stable; re-added devices update in place), so nothing flickers.
    pub(super) fn rescan_classic(&mut self) -> windows::core::Result<()> {
        // Nothing to re-inquire if discovery isn't running (the find step drives this).
        if self.watchers.is_empty() {
            return Ok(());
        }
        // Not while a pairing is under way: the inquiry would starve the link it's being made on.
        if !link_policy::may_rescan(self.pairing_under_way) {
            log::debug!("rescan skipped: a pairing is under way");
            return Ok(());
        }
        self.quiet_classic_scan();
        log::debug!("rescan: restarting Classic discovery for the iPhone");
        let watcher = self.build_watcher(Transport::Classic)?;
        watcher.Start()?;
        self.watchers.push((Transport::Classic, watcher));
        Ok(())
    }

    /// Stop the Classic watcher, and with it the inquiry it runs. The LE watcher and the rows
    /// already found stay as they are (the phone's row keeps its `DeviceInformation`), so nothing
    /// disappears from the list. `rescan_classic` starts it again.
    fn quiet_classic_scan(&mut self) {
        self.watchers.retain(|(t, w)| {
            if *t == Transport::Classic {
                let _ = w.Stop();
                false
            } else {
                true
            }
        });
    }

    pub(super) fn stop_discovery(&mut self) {
        for (_, w) in self.watchers.drain(..) {
            let _ = w.Stop();
        }
        self.discovered.clear();
    }

    pub(super) fn emit_discovered(&self) {
        let mut list: Vec<DiscoveredDevice> = self
            .discovered
            .iter()
            .filter_map(|(id, d)| {
                let connected = bool_property(&d.info, PROP_IS_CONNECTED);
                let name = d.info.Name().map(|n| n.to_string()).unwrap_or_default();
                // A just-connected iPhone can appear before Windows learns its name.
                let name = match (name.is_empty(), connected) {
                    (false, _) => name,
                    (true, true) => "Unnamed device".to_string(),
                    (true, false) => return None,
                };
                let pairing = d.info.Pairing().ok();
                let kind = device_kind::classify(
                    &name,
                    uint_property(&d.info, PROP_LE_APPEARANCE).and_then(|a| u16::try_from(a).ok()),
                    uint_property(&d.info, PROP_COD_MAJOR),
                );
                Some(DiscoveredDevice {
                    id: id.clone(),
                    name,
                    transport: d.transport,
                    paired: pairing.as_ref().and_then(|p| p.IsPaired().ok()).unwrap_or(false),
                    can_pair: pairing.as_ref().and_then(|p| p.CanPair().ok()).unwrap_or(false),
                    connected,
                    kind,
                })
            })
            .collect();
        // Phones first, accessories last; within that, connected first: when the iPhone connects
        // from LightBlue it jumps to the top.
        let rank = |k: DeviceKind| match k {
            DeviceKind::Phone => 0,
            DeviceKind::Unknown => 1,
            DeviceKind::Accessory => 2,
        };
        list.sort_by(|a, b| {
            rank(a.kind)
                .cmp(&rank(b.kind))
                .then(b.connected.cmp(&a.connected))
                .then(b.paired.cmp(&a.paired))
                .then(a.name.cmp(&b.name))
        });
        self.shared.emit(events::DISCOVERED_DEVICES, list);
    }

    /// For a Classic-paired phone, the connected-but-unpaired LE device that is
    /// almost certainly the same phone: same name, or the only such candidate.
    pub(super) fn le_side_of_classic(&self, classic_id: &str) -> Option<(String, String)> {
        let classic = self.discovered.get(classic_id)?;
        if classic.transport != Transport::Classic {
            return None;
        }
        let name = classic.info.Name().ok()?.to_string();
        let candidates: Vec<(&String, String)> = self
            .discovered
            .iter()
            .filter(|(_, d)| d.transport == Transport::Le && bool_property(&d.info, PROP_IS_CONNECTED))
            .filter(|(_, d)| !d.info.Pairing().and_then(|p| p.IsPaired()).unwrap_or(false))
            .map(|(id, d)| (id, d.info.Name().map(|n| n.to_string()).unwrap_or_default()))
            // The lone-candidate guess below must never land on headphones or a keyboard.
            .filter(|(_, n)| device_kind::classify(n, None, None) != DeviceKind::Accessory)
            .collect();
        let pick = candidates
            .iter()
            .find(|(_, n)| *n == name)
            .or_else(|| (candidates.len() == 1).then(|| &candidates[0]))?;
        Some((pick.0.clone(), name))
    }

    pub(super) fn pair(&mut self, id: String, reply: Reply) {
        let Some(d) = self.discovered.get(&id) else {
            // A name carried for this pairing (`Command::UseDevice`'s fallback) mustn't name the next.
            self.carried_name = None;
            let _ = reply.send(Err("That device is no longer in range".into()));
            return;
        };
        let info = d.info.clone();
        let transport = d.transport;
        let name = info.Name().map(|n| n.to_string()).unwrap_or_default();
        // By the same tag as its discovery lines, not its name (see device_kind::log_tag).
        log::info!("pairing started: {} ({transport:?})", device_kind::log_tag(&id));
        // Quiet the scan for the length of the pairing: an inquiry in flight, or one restarted by
        // the find step, takes the radio from the link the pairing is made on (`may_rescan`).
        self.pairing_under_way = true;
        self.quiet_classic_scan();
        let shared = self.shared.clone();
        let progress = self.shared.clone();
        let tx = self.tx.clone();
        tokio::task::spawn_local(async move {
            progress.setup(SetupProgress::started(SetupStep::Pairing));
            // Pairing an unpaired Classic iPhone: note which LE devices are already bonded, so once
            // cross-transport key derivation adds the phone's LE bond we can tell it from the rest.
            let before = if transport == Transport::Classic {
                Some(paired_le_ids().await.unwrap_or_else(|e| {
                    log::warn!("couldn't list bonded LE devices before pairing: {e}");
                    std::collections::HashSet::new()
                }))
            } else {
                None
            };
            // Whether this ceremony made the bond: only then is it tug's to undo if it ends half-done.
            let mut created = false;
            let result = pair_device(&info, shared).await.and_then(|status| match status {
                DevicePairingResultStatus::Paired => {
                    created = true;
                    Ok(())
                }
                DevicePairingResultStatus::AlreadyPaired => Ok(()),
                DevicePairingResultStatus::RejectedByHandler | DevicePairingResultStatus::PairingCanceled => {
                    Err("Pairing was cancelled".to_string())
                }
                DevicePairingResultStatus::AuthenticationTimeout => Err("Pairing timed out".to_string()),
                other => {
                    // The code is for the log; the person gets what it means and what to do.
                    log::info!("pairing refused: {other:?}");
                    Err(pairing_refused(other).to_string())
                }
            });
            progress.setup(match &result {
                Ok(()) => SetupProgress::done(SetupStep::Pairing),
                Err(_) => SetupProgress::failed(SetupStep::Pairing),
            });
            // A Classic iPhone that paired: wait here (off the actor loop, up to ~15 s) for the LE
            // bond cross-transport derivation creates, so adoption is instant and the loop responsive.
            let classic = match (&result, before) {
                (Ok(()), Some(before)) => {
                    let resolved_le = resolve_le_after_classic(&name, &before, &progress).await;
                    Some(ClassicPairing {
                        name,
                        resolved_le,
                        created,
                    })
                }
                _ => None,
            };
            let _ = tx.send(Event::PairingDone {
                id,
                result,
                classic,
                reply,
            });
        });
    }

    /// Adopt an iPhone whose Classic side tug just paired. Windows derives a Bluetooth LE bond for
    /// the same phone (cross-transport key derivation); find it, adopt it for notifications, and
    /// remember the Classic device for texts. The LE bond can appear a moment after the Classic
    /// one, so look a few times over a few seconds before falling back to the address mapping.
    pub(super) async fn adopt_le_after_classic(
        &mut self,
        classic_id: String,
        ctx: ClassicPairing,
    ) -> Result<(), String> {
        // Remember the Classic side for texts however the LE side resolves: the texts pairing is
        // already done, and the message service can connect on it. The one exception is a bond this
        // pairing made that ends half-done, which is undone below (and this with it).
        let texts_before = self.shared.store.setting(keys::TEXTS_DEVICE_ID).ok().flatten();
        let _ = self.shared.store.set_setting(keys::TEXTS_DEVICE_ID, &classic_id);

        let le_id = match ctx.resolved_le {
            Some(id) => {
                log::info!("LE device resolved after Classic pairing");
                id
            }
            None => {
                // Fall back to the old address mapping: works only when both transports share one
                // address, which an iPhone usually doesn't, but costs nothing to try.
                match resolve_le_device(&classic_id, Some(Transport::Classic)).await {
                    Ok(le) => match le.DeviceId() {
                        Ok(id) => {
                            log::info!("LE device resolved by address mapping after Classic pairing");
                            self.shared.setup(SetupProgress::done(SetupStep::Securing));
                            id.to_string()
                        }
                        Err(e) => return Err(e.message().to_string()),
                    },
                    Err(_) => {
                        log::warn!("no LE device appeared after Classic pairing");
                        self.shared.setup(SetupProgress::failed(SetupStep::Securing));
                        let half = half_paired(ctx.created);
                        if half == HalfPaired::Undo {
                            // Left in place, the Classic-only bond is a dead end: Windows calls the
                            // phone paired, so there is no Pair to press and no prompt on the iPhone,
                            // yet nothing tug needs can connect on it. Take it back out, so the phone
                            // shows up unpaired and can be paired cleanly.
                            log::info!("undoing the half-finished pairing");
                            let store = &self.shared.store;
                            let _ = match &texts_before {
                                Some(t) => store.set_setting(keys::TEXTS_DEVICE_ID, t),
                                None => store.delete_setting(keys::TEXTS_DEVICE_ID),
                            };
                            // The phone is looked for again once this pairing is reported
                            // (`Event::PairingDone`), so it shows up unpaired.
                            unpair_device(&classic_id).await;
                        }
                        return Err(half.message().to_string());
                    }
                }
            }
        };
        self.carried_name = Some(ctx.name);
        self.adopt_device(&le_id, Some(&classic_id)).await
    }

    /// Remove a leftover Windows pairing: unpair both the LE and Classic bonds of the phone the id
    /// points at (matched by name, since the two bonds share one), then re-inquire so it reappears
    /// unpaired and ready to pair fresh. Best effort, fully bounded — a bond that's away can't park
    /// the actor loop.
    pub(super) async fn remove_pairing(&mut self, id: String) -> Result<(), String> {
        // The two bonds share a name; collect every paired phone entry with it. Gather the ids
        // first, since the map can't stay borrowed across the await.
        let target_name = self.discovered.get(&id).and_then(|d| real_name(&d.info));
        let mut ids: Vec<String> = self
            .discovered
            .iter()
            .filter(|(_, d)| {
                let name = d.info.Name().map(|n| n.to_string()).unwrap_or_default();
                let kind = device_kind::classify(
                    &name,
                    uint_property(&d.info, PROP_LE_APPEARANCE).and_then(|a| u16::try_from(a).ok()),
                    uint_property(&d.info, PROP_COD_MAJOR),
                );
                let paired = d.info.Pairing().and_then(|p| p.IsPaired()).unwrap_or(false);
                paired
                    && kind == DeviceKind::Phone
                    && target_name
                        .as_deref()
                        .is_some_and(|n| real_name(&d.info).as_deref() == Some(n))
            })
            .map(|(id, _)| id.clone())
            .collect();
        if !ids.contains(&id) {
            ids.push(id);
        }
        log::debug!("removing leftover pairing: {} bond(s)", ids.len());
        for bond in ids {
            unpair_device(&bond).await;
        }
        // Keep scanning so the now-unpaired phone shows up fresh, ready to pair.
        let _ = self.rescan_classic();
        Ok(())
    }

    /// Adopt a device as "the iPhone": persist it and start connecting.
    pub(super) async fn use_device(&mut self, id: &str) -> Result<(), String> {
        self.adopt_device(id, None).await
    }

    /// `use_device`, where `paired_texts` is the Classic (texts) device this adoption just paired
    /// and remembered, if any: it's kept. Without one, a different phone forgets the old texts
    /// device, so texts don't keep reconnecting to the previous phone.
    async fn adopt_device(&mut self, id: &str, paired_texts: Option<&str>) -> Result<(), String> {
        let transport = self.discovered.get(id).map(|d| d.transport);
        let le = resolve_le_device(id, transport).await.map_err(|e| match e {
            // WinRT reports "no such device" as a null result with S_OK.
            BleError::Win(e) if e.code().is_ok() && transport == Some(Transport::Classic) => {
                HalfPaired::Keep.message().to_string()
            }
            BleError::Win(e) if !e.code().is_ok() => {
                format!("Couldn't open that device over Bluetooth LE: {}", e.message())
            }
            // No such device, or Windows didn't answer in time.
            _ => "Windows couldn't reach that iPhone over Bluetooth. Keep Settings › Bluetooth open on your iPhone, then try again here.".to_string(),
        })?;
        let le_id = le.DeviceId().map_err(|e| e.message().to_string())?.to_string();
        log::info!("using device {le_id}");
        let name = le.Name().map(|n| n.to_string()).unwrap_or_default();
        let carried = self.carried_name.take();
        let name = match (name.is_empty(), carried) {
            (false, _) => name,
            (true, Some(c)) => c,
            (true, None) => "iPhone".to_string(),
        };
        let store = &self.shared.store;
        // Re-adopting the same phone keeps its known model; a different phone starts without one
        // (its own is read on connect), so the sidebar never pictures the previous phone.
        let model = (self.device_id.as_deref() == Some(le_id.as_str()))
            .then(|| store.setting(keys::DEVICE_MODEL).ok().flatten())
            .flatten();
        if model.is_none() {
            let _ = store.delete_setting(keys::DEVICE_MODEL);
        }
        store.set_setting(keys::DEVICE_ID, &le_id).map_err(|e| e.to_string())?;
        store.set_setting(keys::DEVICE_NAME, &name).map_err(|e| e.to_string())?;
        self.drop_link();
        // A different phone: what the Bluetooth inventory knew (and its schedule) was the old one's,
        // and what the message worker knew (its session, health, contacts) too.
        let different = self.device_id.as_deref() != Some(le_id.as_str());
        match texts_device_on_adopt(different, paired_texts) {
            TextsDevice::Keep => {}
            TextsDevice::Set(t) => {
                let _ = self.shared.store.set_setting(keys::TEXTS_DEVICE_ID, t);
            }
            TextsDevice::Forget => {
                let _ = self.shared.store.delete_setting(keys::TEXTS_DEVICE_ID);
            }
        }
        if different {
            self.reset_inventory();
            if let Some(map) = self.shared.map.get() {
                map.forget();
            }
        }
        self.device_id = Some(le_id.clone());
        self.retry_in = 0;
        self.connect_failures = 0;
        // A freshly adopted phone: not away, and watched for "pair again" until it first connects.
        self.away_since = None;
        self.last_poke = None;
        self.connected_since_adopt = false;
        self.adopt_timeouts = 0;
        // A new phone: no session yet this run, and its grace period starts now.
        self.had_session = false;
        self.adopted_at = Some(Instant::now());
        // Just paired: not yet a bond that has worked here (its own "pair again" rule covers it).
        let change = self.forgotten.replace(false);
        self.note_forgotten(change, "a phone was paired");
        self.stop_discovery();
        self.shared.update_status(|s| {
            s.device = Some(PairedDevice { id: le_id, name, model });
            s.connection = ConnectionState::Disconnected;
            s.last_error = None;
            s.pairing_stale = false;
            s.away = false;
            // A different phone: what tug concluded about the last one doesn't carry over.
            s.not_iphone = false;
            s.texts_were_connected = false;
        });
        Ok(())
    }

    /// Start over: drop and unpair both bonds tug knows about — the notifications (LE) device
    /// and the remembered texts (Classic) device — and clear the remembered ids, so a phone the
    /// user replaced (or that forgot this PC) leaves nothing stale behind for the next pairing.
    pub(super) async fn forget(&mut self) -> Result<(), String> {
        let le_id = self.device_id.take();
        // Read the texts device id before deleting the setting, so we can unpair it too.
        let texts_id = self.shared.store.setting(keys::TEXTS_DEVICE_ID).ok().flatten();
        self.drop_link();
        self.away_since = None;
        self.last_poke = None;
        let change = self.forgotten.replace(false);
        self.note_forgotten(change, "the pairing was removed to pair again");
        self.shared.update_status(|s| s.away = false);
        self.reset_inventory();
        let store = &self.shared.store;
        let _ = store.delete_setting(keys::DEVICE_ID);
        let _ = store.delete_setting(keys::DEVICE_NAME);
        let _ = store.delete_setting(keys::DEVICE_MODEL);
        // Forget the remembered texts phone too, so a new phone isn't matched to the old id.
        let _ = store.delete_setting(keys::TEXTS_DEVICE_ID);
        // The old phone's recent calls (saved for the next launch) go with it.
        self.shared.set_calls(Vec::new());
        self.shared.update_status(|s| {
            s.device = None;
            s.connection = ConnectionState::NoDevice;
            s.last_error = None;
            s.pairing_stale = false;
            s.awaiting_phone_allow = false;
            s.awaiting_unlock = false;
            s.phone_restarted = false;
            s.not_iphone = false;
            s.texts_were_connected = false;
            s.reconnecting = false;
            s.texts_pairing = crate::map::health::TextsPairing::Unknown;
            s.texts_device = None;
            s.messages_error = None;
            s.contacts_error = None;
            s.contacts_shared = false;
            s.contacts_off = false;
            s.services = Services::default();
        });
        // The message worker drops its session and everything it knew about the old phone, so a
        // sync in flight can't write the old texts health or contacts state back afterwards.
        if let Some(map) = self.shared.map.get() {
            map.forget();
        }
        // Best effort: a stale Windows bond makes re-pairing fail silently. The Classic (texts)
        // bond and the LE (notifications) bond are separate Windows pairings; remove both.
        for id in [le_id, texts_id].into_iter().flatten() {
            unpair_device(&id).await;
        }
        Ok(())
    }
}

/// Pair the iPhone's Classic (texts) side from inside tug, so the Texts step doesn't have to send
/// people to Windows › Add device. LE (notifications) must be paired first — cross-transport key
/// derivation depends on that order. Runs a one-shot inquiry for unpaired Classic devices (the
/// iPhone must have Settings › Bluetooth open), picks the one matching the adopted phone with pure
/// logic, pairs it with the PIN shown in tug, and remembers it. Runs as its own task (it touches no
/// actor state), so the inquiry and the pairing ceremony never hold the actor loop.
pub(super) async fn pair_texts(shared: Arc<Shared>) -> Result<(), String> {
    let le_name = match shared.status().device {
        Some(d) => d.name,
        None => return Err("Pair your iPhone for notifications first, then set up texts.".into()),
    };
    let candidates = discover_unpaired_classic().await?;
    let pick = crate::map::pick::choose_texts_candidate(&candidates, &le_name).ok_or_else(|| {
        "Couldn't find your iPhone to pair for texts. On the iPhone, open Settings › Bluetooth and keep it on screen, then try again."
            .to_string()
    })?;
    let id = pick.id.clone();
    // By the same tag as the inquiry lines, so the log shows which candidate was picked.
    log::info!("pairing for texts: {}", device_kind::log_tag(&id));
    let op = DeviceInformation::CreateFromIdAsync(&HSTRING::from(id.as_str())).map_err(|e| e.message().to_string())?;
    let info = winrt::bounded_for(winrt::DISCOVERY_TIMEOUT, op)
        .await
        .map_err(|e| e.to_string())?;
    let status = pair_device(&info, shared.clone()).await?;
    match status {
        DevicePairingResultStatus::Paired | DevicePairingResultStatus::AlreadyPaired => {}
        DevicePairingResultStatus::RejectedByHandler | DevicePairingResultStatus::PairingCanceled => {
            return Err("Texts pairing was cancelled".into())
        }
        DevicePairingResultStatus::AuthenticationTimeout => return Err("Texts pairing timed out".into()),
        other => {
            log::info!("texts pairing refused: {other:?}");
            return Err(pairing_refused(other).to_string());
        }
    }
    // Remember this phone as the texts device and ask the message service to connect now.
    let _ = shared.store.set_setting(keys::TEXTS_DEVICE_ID, &id);
    if let Some(map) = shared.map.get() {
        map.refresh();
    }
    log::info!("paired for texts; message service will connect");
    Ok(())
}

/// One-shot inquiry for unpaired Classic devices (`GetDeviceSelectorFromPairingState(false)`).
/// Only run during the Texts step; the iPhone appears only while its Settings › Bluetooth screen
/// is open. Bounded, so a quiet radio can't park the actor.
async fn discover_unpaired_classic() -> std::result::Result<Vec<crate::map::pick::UnpairedDevice>, String> {
    use crate::map::pick::UnpairedDevice;
    let selector = BluetoothDevice::GetDeviceSelectorFromPairingState(false).map_err(|e| e.message().to_string())?;
    let props = IIterable::<HSTRING>::from(vec![HSTRING::from(PROP_COD_MAJOR)]);
    let op = DeviceInformation::FindAllAsyncAqsFilterAndAdditionalProperties(&selector, &props)
        .map_err(|e| e.message().to_string())?;
    let infos = winrt::bounded_for(winrt::DISCOVERY_TIMEOUT, op)
        .await
        .map_err(|e| e.to_string())?;
    let mut out = Vec::new();
    for info in infos {
        let Ok(id) = info.Id() else { continue };
        let name = info.Name().map(|n| n.to_string()).unwrap_or_default();
        let kind = device_kind::classify(&name, None, uint_property(&info, PROP_COD_MAJOR));
        // Everything discoverable nearby shows up here, named after its owner more often than
        // not: log a tag and what tug takes it for, never the name.
        log::info!("texts inquiry: {} ({kind:?})", device_kind::log_tag(&id.to_string()));
        out.push(UnpairedDevice {
            id: id.to_string(),
            name,
            kind,
        });
    }
    Ok(out)
}

/// The paired (bonded) Bluetooth LE devices Windows knows, as candidates for the LE side of a
/// just-paired Classic iPhone. Enumeration only (no inquiry), so it's quick; bounded all the same.
async fn paired_le_candidates() -> std::result::Result<Vec<crate::map::pick::LeCandidate>, String> {
    use crate::map::pick::LeCandidate;
    let selector = BluetoothLEDevice::GetDeviceSelectorFromPairingState(true).map_err(|e| e.message().to_string())?;
    let props = IIterable::<HSTRING>::from(vec![HSTRING::from(PROP_LE_APPEARANCE)]);
    let op = DeviceInformation::FindAllAsyncAqsFilterAndAdditionalProperties(&selector, &props)
        .map_err(|e| e.message().to_string())?;
    let infos = winrt::bounded_for(winrt::DISCOVERY_TIMEOUT, op)
        .await
        .map_err(|e| e.to_string())?;
    let mut out = Vec::new();
    for info in infos {
        let Ok(id) = info.Id() else { continue };
        let name = info.Name().map(|n| n.to_string()).unwrap_or_default();
        let appearance = uint_property(&info, PROP_LE_APPEARANCE).and_then(|a| u16::try_from(a).ok());
        out.push(LeCandidate {
            id: id.to_string(),
            name: name.clone(),
            kind: device_kind::classify(&name, appearance, None),
        });
    }
    Ok(out)
}

/// Just the ids of the bonded LE devices, to snapshot before a Classic pairing.
async fn paired_le_ids() -> std::result::Result<std::collections::HashSet<String>, String> {
    Ok(paired_le_candidates().await?.into_iter().map(|c| c.id).collect())
}

/// Look for the LE bond cross-transport derivation creates for a just-paired Classic iPhone,
/// retrying for ~15 s because it can show up a little later (one run took three attempts, and one
/// had none appear within the old ~5 s). Runs off the actor loop (in the pairing task), so the wait
/// never blocks other commands. Pure choice in `map::pick`.
async fn resolve_le_after_classic(
    classic_name: &str,
    before: &std::collections::HashSet<String>,
    shared: &Shared,
) -> Option<String> {
    const ATTEMPTS: u32 = 15;
    for attempt in 1..=ATTEMPTS {
        // Each look is told to the UI, so this wait counts up on screen instead of sitting still.
        shared.setup(SetupProgress::started(SetupStep::Securing).attempt(attempt, ATTEMPTS));
        match paired_le_candidates().await {
            Ok(candidates) => {
                if let Some(c) = crate::map::pick::choose_le_after_classic(&candidates, classic_name, before) {
                    shared.setup(SetupProgress::done(SetupStep::Securing));
                    return Some(c.id.clone());
                }
                log::debug!("LE bond not visible yet after Classic pairing (attempt {attempt}/{ATTEMPTS})");
            }
            Err(e) => log::warn!("listing bonded LE devices after Classic pairing: {e}"),
        }
        if attempt < ATTEMPTS {
            tokio::time::sleep(Duration::from_secs(1)).await;
        }
    }
    None
}

/// Lower-cased, trimmed device name, or None when it isn't a real one yet ("Unnamed device").
fn real_name(info: &DeviceInformation) -> Option<String> {
    let n = info
        .Name()
        .map(|n| n.to_string())
        .unwrap_or_default()
        .trim()
        .to_lowercase();
    (!n.is_empty() && n != "unnamed device").then_some(n)
}

/// Remove one Windows Bluetooth bond by device id. Best effort and fully bounded, so a phone
/// that's away (CreateFromIdAsync or UnpairAsync hanging) can't park the actor loop.
pub(super) async fn unpair_device(id: &str) {
    let op = match DeviceInformation::CreateFromIdAsync(&HSTRING::from(id)) {
        Ok(op) => op,
        Err(e) => return log::debug!("unpair {id}: {}", e.message()),
    };
    let info = match winrt::bounded_for(winrt::DISCOVERY_TIMEOUT, op).await {
        Ok(info) => info,
        Err(e) => return log::debug!("unpair {id}: {e}"),
    };
    if let Ok(op) = info.Pairing().and_then(|p| p.UnpairAsync()) {
        match winrt::bounded_for(winrt::DISCOVERY_TIMEOUT, op).await {
            Ok(status) => log::info!("unpaired {id}: {:?}", status.Status()),
            Err(e) => log::debug!("unpair {id}: {e}"),
        }
    }
}

/// Everything a pairing ceremony left showing or registered, undone on every way out of
/// `pair_device`: success, a refusal, a Windows error, the time limit, or the task being dropped.
struct PairingCleanup {
    custom: DeviceInformationCustomPairing,
    token: i64,
    shared: Arc<Shared>,
    /// The id of the last PIN prompt this pairing opened (0: none).
    last_prompt: Arc<AtomicU64>,
}

impl Drop for PairingCleanup {
    fn drop(&mut self) {
        // Re-pairing the same device must not stack a second handler on it (each would open its
        // own prompt and deferral, and Windows waits for every deferral).
        let _ = self.custom.RemovePairingRequested(self.token);
        // This pairing's prompt, if still open: dropping its channel wakes its helper at once, which
        // then completes Windows' deferral without accepting. A newer pairing's prompt is left alone.
        // Informational (ConfirmOnly) prompts have an id too, so this clears them as well; a newer
        // pairing's dialog is never told to close.
        let id = self.last_prompt.load(Ordering::SeqCst);
        if id != 0 && self.shared.close_pairing_confirm(id) {
            self.shared.emit(events::PAIRING_REQUEST_CLOSED, ());
        }
    }
}

/// Pair with a PIN prompt routed through the tug UI. Bounded (`PAIR_TIMEOUT`): Windows' pairing
/// call is started off the actor thread, and a ceremony that never ends is cancelled and reported
/// as timed out.
pub(super) async fn pair_device(
    info: &DeviceInformation,
    shared: Arc<Shared>,
) -> Result<DevicePairingResultStatus, String> {
    let msg = |e: windows::core::Error| e.message().to_string();
    let pairing = info.Pairing().map_err(msg)?;
    if pairing.IsPaired().map_err(msg)? {
        return Ok(DevicePairingResultStatus::AlreadyPaired);
    }
    let device_name = Some(info.Name().map_err(msg)?.to_string())
        .filter(|n| !n.is_empty())
        .unwrap_or_else(|| "your iPhone".to_string());
    let custom = pairing.Custom().map_err(msg)?;
    let last_prompt = Arc::new(AtomicU64::new(0));
    let prompt_ids = last_prompt.clone();
    let handler_shared = shared.clone();
    let token = custom
        .PairingRequested(&TypedEventHandler::<
            DeviceInformationCustomPairing,
            DevicePairingRequestedEventArgs,
        >::new(move |_, args| {
            let shared = &handler_shared;
            let Some(args) = args.as_ref() else { return Ok(()) };
            log::info!("pairing requested by Windows: kind {:?}", args.PairingKind()?);
            if args.PairingKind()? == DevicePairingKinds::ConfirmOnly {
                // Windows accepts on its own; the user taps "Pair" on the iPhone. Show that in tug so
                // the screen isn't blank while the phone waits for them.
                prompt_ids.store(shared.open_pairing_info(), Ordering::SeqCst);
                shared.emit(
                    events::PAIRING_REQUEST,
                    PairingRequest {
                        device_name: device_name.clone(),
                        pin: None,
                        confirm_on_phone: true,
                    },
                );
                shared.setup(SetupProgress::started(SetupStep::PhoneConfirm));
                return args.Accept();
            }
            // ConfirmPinMatch / DisplayPin: show the code and let the user decide.
            let pin = args.Pin().ok().map(|p| p.to_string()).filter(|p| !p.is_empty());
            let deferral = args.GetDeferral()?;
            let (tx, rx) = sync_channel(1);
            let id = shared.open_pairing_confirm(tx);
            prompt_ids.store(id, Ordering::SeqCst);
            shared.emit(
                events::PAIRING_REQUEST,
                PairingRequest {
                    device_name: device_name.clone(),
                    pin,
                    confirm_on_phone: false,
                },
            );
            let args = args.clone();
            let shared = shared.clone();
            std::thread::spawn(move || {
                // An answer, the time limit, or the pairing ending (its cleanup drops the channel).
                if rx.recv_timeout(PIN_CONFIRM_TIMEOUT).unwrap_or(false) {
                    let _ = args.Accept();
                    // This PC's side is answered; the rest waits on Pair being tapped on the iPhone.
                    shared.setup(SetupProgress::started(SetupStep::PhoneConfirm));
                }
                let _ = deferral.Complete();
                // Only this prompt: a leftover helper must not close the next pairing's dialog.
                if shared.close_pairing_confirm(id) {
                    shared.emit(events::PAIRING_REQUEST_CLOSED, ());
                }
            });
            Ok(())
        }))
        .map_err(msg)?;
    let _cleanup = PairingCleanup {
        custom: custom.clone(),
        token,
        shared,
        last_prompt,
    };
    let kinds = DevicePairingKinds::ConfirmOnly | DevicePairingKinds::ConfirmPinMatch | DevicePairingKinds::DisplayPin;
    // Started on a helper thread: Windows can block the call that starts an operation.
    let op = winrt::off_thread(winrt::DISCOVERY_TIMEOUT, move || {
        Ok(custom.PairWithProtectionLevelAsync(kinds, DevicePairingProtectionLevel::Encryption)?)
    })
    .await
    .map_err(|e| e.to_string())?;
    match tokio::time::timeout(PAIR_TIMEOUT, op.clone()).await {
        Ok(result) => result.and_then(|r| r.Status()).map_err(msg),
        Err(_) => {
            log::warn!(
                "pairing didn't finish within {}s; cancelling it",
                PAIR_TIMEOUT.as_secs()
            );
            let _ = op.Cancel();
            Ok(DevicePairingResultStatus::AuthenticationTimeout)
        }
    }
}

pub(super) fn bool_property(info: &DeviceInformation, key: &str) -> bool {
    info.Properties()
        .and_then(|p| p.Lookup(&HSTRING::from(key)))
        .and_then(|v| v.cast::<IReference<bool>>())
        .and_then(|r| r.Value())
        .unwrap_or(false)
}

/// An unsigned-integer property, whichever width Windows stored it as.
pub(super) fn uint_property(info: &DeviceInformation, key: &str) -> Option<u32> {
    let v = info.Properties().and_then(|p| p.Lookup(&HSTRING::from(key))).ok()?;
    if let Ok(r) = v.cast::<IReference<u16>>() {
        return r.Value().ok().map(u32::from);
    }
    if let Ok(r) = v.cast::<IReference<u8>>() {
        return r.Value().ok().map(u32::from);
    }
    v.cast::<IReference<u32>>().and_then(|r| r.Value()).ok()
}

/// What adopting a phone does to the remembered texts (Classic) device.
#[derive(Debug, PartialEq, Eq)]
enum TextsDevice<'a> {
    /// Same phone, nothing paired just now: leave it.
    Keep,
    /// This adoption just paired the phone's Classic side: that's the texts device.
    Set(&'a str),
    /// A different phone, and no texts device paired with it: forget the old phone's, or texts
    /// would keep reconnecting to the previous phone.
    Forget,
}

/// Pure, so the rule is tested without Bluetooth.
fn texts_device_on_adopt(different_phone: bool, paired_texts: Option<&str>) -> TextsDevice<'_> {
    match (paired_texts, different_phone) {
        (Some(t), _) => TextsDevice::Set(t),
        (None, true) => TextsDevice::Forget,
        (None, false) => TextsDevice::Keep,
    }
}

/// Why Windows said a pairing didn't happen, in the person's words and with the next step. Windows
/// gives a status code; shown raw ("Pairing failed (DevicePairingResultStatus(9))") it told nobody
/// anything. Pure, so the wording is tested without Bluetooth.
fn pairing_refused(status: DevicePairingResultStatus) -> &'static str {
    match status {
        // The phone turned down the keys, or says it's already paired with this PC: its side of an
        // old pairing is in the way (this PC's was removed, by Start over or in Windows). Seen on a
        // real phone: refused within seconds, before any code was shown, and the very next try
        // paired. So the cheap step comes first, and forgetting this PC on the phone second.
        DevicePairingResultStatus::AuthenticationFailure | DevicePairingResultStatus::RemoteDeviceHasAssociation => {
            "Your iPhone turned the pairing down. Click Pair here again: a second try can go through. If it's turned down again, your iPhone still remembers this PC from before: on the iPhone, open Settings › Bluetooth, tap ⓘ next to this PC and choose Forget This Device, then pair again."
        }
        DevicePairingResultStatus::NotReadyToPair | DevicePairingResultStatus::ConnectionRejected => {
            "Your iPhone wasn't ready to pair. Keep Settings › Bluetooth open on it, then click Pair here again."
        }
        DevicePairingResultStatus::TooManyConnections | DevicePairingResultStatus::HardwareFailure => {
            "This PC's Bluetooth couldn't take the pairing. Turn Bluetooth off and on again in Windows, then click Pair here again."
        }
        DevicePairingResultStatus::OperationAlreadyInProgress => {
            "A pairing is already under way. Give it a moment, then click Pair here again."
        }
        _ => {
            "The pairing didn't go through. Keep Settings › Bluetooth open on your iPhone and click Pair here again. If it keeps happening, choose Forget This Device for this PC on the iPhone first."
        }
    }
}

/// What to do with an iPhone's Classic bond when the LE bond tug needs never followed it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum HalfPaired {
    /// This pairing made the bond: take it back out, so the phone can be paired cleanly.
    Undo,
    /// Windows already held it (paired from Windows' own settings, say, for calls): not tug's to
    /// remove without being asked.
    Keep,
}

/// Pure, so the rule is tested without Bluetooth.
fn half_paired(created_now: bool) -> HalfPaired {
    if created_now {
        HalfPaired::Undo
    } else {
        HalfPaired::Keep
    }
}

impl HalfPaired {
    /// What the person reads. Never "tap Pair again" on the iPhone: with Windows already holding
    /// its half there is no pairing prompt on the phone to tap. The way through is for the iPhone
    /// to let go of its half too, then pair from the start.
    fn message(self) -> &'static str {
        match self {
            HalfPaired::Undo => {
                "Your iPhone only half paired, so tug undid it. On your iPhone, open Settings › Bluetooth, tap ⓘ next to this PC and choose Forget This Device. Then click Pair here again."
            }
            HalfPaired::Keep => {
                "Windows has this iPhone paired for calls and audio only, not the connection your notifications need. Remove it (here, or under Bluetooth in Windows Settings), choose Forget This Device for this PC under Settings › Bluetooth on your iPhone, then pair again."
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::{half_paired, pairing_refused, texts_device_on_adopt, HalfPaired, TextsDevice};
    use windows::Devices::Enumeration::DevicePairingResultStatus;

    #[test]
    fn a_refused_pairing_says_what_it_means_never_a_status_code() {
        // Every status Windows has for a pairing that didn't happen (0 is Paired, 3 AlreadyPaired).
        for code in (1..=19).filter(|c| *c != 3) {
            let said = pairing_refused(DevicePairingResultStatus(code));
            assert!(!said.contains("DevicePairingResultStatus"), "{code}: {said}");
            assert!(
                !said.chars().any(|c| c.is_ascii_digit()),
                "no codes in what people read: {said}"
            );
            assert!(said.contains("again"), "it ends in something to do: {said}");
        }
    }

    #[test]
    fn a_phone_that_turns_the_keys_down_is_sent_to_forget_this_pc() {
        // What a real iPhone answered (9) after this PC's side of the pairing had been removed.
        for status in [
            DevicePairingResultStatus::AuthenticationFailure,
            DevicePairingResultStatus::RemoteDeviceHasAssociation,
        ] {
            let said = pairing_refused(status);
            assert!(said.contains("Forget This Device"), "{said}");
            assert!(
                !said.contains("tap Pair"),
                "there is no prompt on the iPhone to tap: {said}"
            );
        }
    }

    #[test]
    fn a_half_finished_pairing_is_undone_only_when_this_pairing_made_it() {
        assert_eq!(half_paired(true), HalfPaired::Undo);
        assert_eq!(
            half_paired(false),
            HalfPaired::Keep,
            "a bond Windows already held isn't tug's to remove unasked"
        );
    }

    #[test]
    fn a_half_finished_pairing_never_sends_people_to_a_prompt_that_isnt_there() {
        for half in [HalfPaired::Undo, HalfPaired::Keep] {
            let said = half.message();
            assert!(
                !said.contains("tap Pair again"),
                "Windows holds its half, so the iPhone shows nothing to tap: {said}"
            );
            assert!(
                said.contains("Forget This Device"),
                "the iPhone has to drop its half before a fresh pairing can finish: {said}"
            );
        }
        assert!(
            HalfPaired::Keep.message().contains("Remove"),
            "Keep leaves the bond; say how to clear it"
        );
    }

    #[test]
    fn a_different_phone_never_keeps_the_old_phones_texts_device() {
        assert_eq!(texts_device_on_adopt(true, None), TextsDevice::Forget);
        assert_eq!(
            texts_device_on_adopt(true, Some("classic-new")),
            TextsDevice::Set("classic-new"),
            "the Classic side this pairing just set up is the texts device"
        );
        assert_eq!(
            texts_device_on_adopt(false, None),
            TextsDevice::Keep,
            "re-adopting the same phone"
        );
        assert_eq!(
            texts_device_on_adopt(false, Some("classic-1")),
            TextsDevice::Set("classic-1")
        );
    }
}
