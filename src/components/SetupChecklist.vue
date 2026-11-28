<script setup lang="ts">
import { computed } from "vue";
import { Smartphone } from "lucide-vue-next";
import { isWorking, progressOf, summary, type SetupLine } from "../lib/setupProgress";
import KnotCheck from "./KnotCheck.vue";
import RopeHaul from "./RopeHaul.vue";
import RopeSpinner from "./RopeSpinner.vue";
import TugMark from "./TugMark.vue";

// What tug is doing right now, as lines that tick off: the loop of rope turns while something is
// under way, the rope is hauled across as steps finish, and each finished line ties a knot. Every
// line is real (lib/setupProgress reads them from the backend's moments and the device status), so
// nothing here moves unless tug or the iPhone is actually doing something.
const props = defineProps<{ lines: SetupLine[] }>();

const working = computed(() => isWorking(props.lines));
const progress = computed(() => progressOf(props.lines));
const sentence = computed(() => summary(props.lines));
const allDone = computed(() => props.lines.length > 0 && props.lines.every((l) => l.state === "done"));
</script>

<template>
  <div class="flex flex-col gap-3 rounded-xl bg-surface-card px-4 py-3.5">
    <div class="flex items-center gap-3">
      <RopeSpinner v-if="working" :size="24" class="text-ink" />
      <!-- Keyed, so the logo gives its tug at the moment everything is in. -->
      <TugMark v-else :key="String(allDone)" :size="24" :class="['shrink-0 text-ink', allDone ? 'animate-logo-tug' : '']" />
      <p class="min-w-0 flex-1 text-[14px] font-medium text-body-strong" aria-live="polite">{{ sentence }}</p>
    </div>

    <RopeHaul :progress="progress" :working="working" class="text-ink" />

    <ul class="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
      <li
        v-for="(l, i) in lines"
        :key="l.key"
        class="animate-step-in flex min-w-0 items-center gap-2 text-[13px]"
        :style="{ animationDelay: `${i * 45}ms` }"
      >
        <span class="flex size-4 shrink-0 items-center justify-center">
          <KnotCheck v-if="l.state === 'done'" :size="16" />
          <RopeSpinner v-else-if="l.state === 'active'" :size="15" class="text-body" />
          <Smartphone v-else-if="l.state === 'you'" :size="15" class="animate-nudge text-ink" />
          <span v-else-if="l.state === 'failed'" class="size-2 rounded-full bg-accent-amber" />
          <span v-else class="size-2 rounded-full border border-muted-soft" />
        </span>
        <span
          :class="[
            'min-w-0 truncate',
            l.state === 'you' ? 'font-medium text-ink' : l.state === 'todo' ? 'text-muted-soft' : 'text-body',
          ]"
        >
          {{ l.label }}
        </span>
        <!-- Keyed by its text, so a count that changes (7 of 15, 8 of 15) steps in afresh. -->
        <span v-if="l.detail" :key="l.detail" class="animate-step-in ml-auto shrink-0 tabular-nums text-muted">{{ l.detail }}</span>
      </li>
    </ul>
  </div>
</template>
