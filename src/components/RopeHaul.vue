<script setup lang="ts">
// Setup's progress bar, as a rope being hauled from this PC towards the iPhone: the rope reaches
// as far as the steps done, its twist slides along while tug is working, and the far knot ties
// (turns teal) when everything is in. Rope takes currentColor; the knots are the logo's.
import { computed, useId } from "vue";

const props = defineProps<{
  /** 0 to 1: the share of steps done (lib/setupProgress progressOf). */
  progress: number;
  /** Something is under way: the rope moves. */
  working: boolean;
}>();
const maskId = `rope-haul-${useId()}`;

// A 240 x 12 box; the rope runs between the two knots.
const FROM = 8;
const TO = 232;
const share = computed(() => Math.min(1, Math.max(0, props.progress)));
const reach = computed(() => FROM + (TO - FROM) * share.value);
const tied = computed(() => share.value >= 1);
// The twist: slanted cuts every 6 units, drawn past both ends so the slide (one spacing, see
// `animate-rope-haul`) never shows a gap.
const cuts = Array.from({ length: 44 }, (_, i) => {
  const x = -6 + i * 6;
  return `M${x} 3.2L${x + 2.6} 8.8`;
}).join("");
</script>

<template>
  <svg
    viewBox="0 0 240 12"
    class="block w-full"
    role="progressbar"
    aria-label="Setup progress"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(share * 100)"
  >
    <defs>
      <mask :id="maskId" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="12">
        <rect width="240" height="12" fill="white" />
        <path :d="cuts" stroke="black" stroke-width="0.8" stroke-linecap="round" :class="working ? 'animate-rope-haul' : ''" />
      </mask>
    </defs>
    <!-- Where the rope is headed: a dotted line to the iPhone's end. -->
    <line :x1="FROM" y1="6" :x2="TO" y2="6" class="stroke-muted-soft" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="0.1 5" />
    <!-- The rope so far. Width is a style so it glides to its new length. -->
    <rect
      :x="FROM"
      y="4.2"
      height="3.6"
      rx="1.8"
      fill="currentColor"
      :mask="`url(#${maskId})`"
      class="transition-[width] duration-700 ease-out motion-reduce:transition-none"
      :style="{ width: `${reach - FROM}px` }"
    />
    <!-- The iPhone's end: an open ring until the rope arrives, then tied. -->
    <circle
      :cx="TO"
      cy="6"
      r="2.6"
      :class="['transition-colors duration-500', tied ? 'fill-accent-teal stroke-accent-teal' : 'fill-none stroke-muted-soft']"
      stroke-width="1.4"
    />
    <!-- This PC's knot, and the knot at the rope's working end. -->
    <circle :cx="FROM" cy="6" r="2.3" class="fill-primary" />
    <circle
      v-if="!tied"
      cy="6"
      r="2.3"
      class="fill-primary transition-[cx] duration-700 ease-out motion-reduce:transition-none"
      :style="{ cx: `${reach}px` }"
    />
  </svg>
</template>
