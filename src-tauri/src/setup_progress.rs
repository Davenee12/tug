//! Setup progress: what tug is doing while an iPhone is paired and first synced, told to the UI as
//! it happens (`events::SETUP_PROGRESS`), so a wait shows the real step under way rather than a bare
//! spinner.
//!
//! These are moments, not state: `DeviceStatus` stays the truth about what works. The UI folds
//! them into its setup checklist (`src/lib/setupProgress.ts`), which mirrors these types
//! (`src/types/protocol.ts`), and falls back to the status for anything it didn't hear.

use serde::Serialize;

/// The steps of setting up an iPhone, in the order they happen.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum SetupStep {
    /// The pairing ceremony with Windows (the code on both screens).
    Pairing,
    /// The PC's side is answered; the iPhone still has to be tapped.
    PhoneConfirm,
    /// Waiting for the bond notifications need to follow the first one. `count` of `of` tries.
    Securing,
    /// Opening the link and finding what the iPhone shares.
    Linking,
    /// Subscribing to notifications, which a new pairing holds until Allow is tapped.
    Allow,
    /// Music controls are ready.
    Media,
    /// The battery level is ready.
    Battery,
    /// Opening message access.
    Texts,
    /// The first look over the inbox. `count` texts.
    Inbox,
    /// Names for numbers. `count` people.
    Contacts,
    /// Recent calls. `count` calls.
    Calls,
    /// Contact photos. `count` photos.
    Photos,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum StepState {
    Started,
    Done,
    Failed,
}

/// One moment of setup, as sent to the UI.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SetupProgress {
    pub step: SetupStep,
    pub state: StepState,
    /// How many: the try under way (`Securing`), or what a finished step brought (texts, people,
    /// calls, photos). Never a name, a number or anything else from the phone.
    pub count: Option<u32>,
    /// Out of how many, where there's a known end (`Securing`'s tries).
    pub of: Option<u32>,
}

impl SetupProgress {
    pub fn started(step: SetupStep) -> Self {
        Self::new(step, StepState::Started)
    }

    pub fn done(step: SetupStep) -> Self {
        Self::new(step, StepState::Done)
    }

    pub fn failed(step: SetupStep) -> Self {
        Self::new(step, StepState::Failed)
    }

    fn new(step: SetupStep, state: StepState) -> Self {
        Self {
            step,
            state,
            count: None,
            of: None,
        }
    }

    /// With how many it brought. A count too big for the wire (never, in practice) is capped.
    pub fn count(mut self, n: usize) -> Self {
        self.count = Some(u32::try_from(n).unwrap_or(u32::MAX));
        self
    }

    /// Try `n` of `of`.
    pub fn attempt(mut self, n: u32, of: u32) -> Self {
        self.count = Some(n);
        self.of = Some(of);
        self
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn it_reaches_the_ui_in_the_shape_protocol_ts_mirrors() {
        let json = serde_json::to_value(SetupProgress::started(SetupStep::PhoneConfirm)).unwrap();
        assert_eq!(
            json,
            serde_json::json!({ "step": "phoneConfirm", "state": "started", "count": null, "of": null })
        );
    }

    #[test]
    fn a_try_carries_which_one_and_out_of_how_many() {
        let json = serde_json::to_value(SetupProgress::started(SetupStep::Securing).attempt(7, 15)).unwrap();
        assert_eq!(
            json,
            serde_json::json!({ "step": "securing", "state": "started", "count": 7, "of": 15 })
        );
    }

    #[test]
    fn a_finished_step_says_how_many_it_brought() {
        let p = SetupProgress::done(SetupStep::Contacts).count(35);
        assert_eq!((p.state, p.count, p.of), (StepState::Done, Some(35), None));
        assert_eq!(
            SetupProgress::done(SetupStep::Inbox).count(usize::MAX).count,
            Some(u32::MAX)
        );
    }

    #[test]
    fn every_step_has_the_name_the_ui_knows_it_by() {
        // The order and names `SETUP_STEPS` in src/lib/setupProgress.ts lists.
        let names: Vec<String> = [
            SetupStep::Pairing,
            SetupStep::PhoneConfirm,
            SetupStep::Securing,
            SetupStep::Linking,
            SetupStep::Allow,
            SetupStep::Media,
            SetupStep::Battery,
            SetupStep::Texts,
            SetupStep::Inbox,
            SetupStep::Contacts,
            SetupStep::Calls,
            SetupStep::Photos,
        ]
        .iter()
        .map(|s| serde_json::to_value(s).unwrap().as_str().unwrap().to_string())
        .collect();
        assert_eq!(
            names,
            [
                "pairing",
                "phoneConfirm",
                "securing",
                "linking",
                "allow",
                "media",
                "battery",
                "texts",
                "inbox",
                "contacts",
                "calls",
                "photos"
            ]
        );
    }
}
