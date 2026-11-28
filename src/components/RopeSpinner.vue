<script setup lang="ts">
// tug's spinner: a loop of the logo's twisted rope, turning, with the logo's two knots at its ends.
// Used wherever tug is busy with something real (lib/setupProgress). Rope takes currentColor.
// Under reduced motion the loop sits still (style.css).
import { useId } from "vue";

withDefaults(defineProps<{ size?: number }>(), { size: 16 });
const maskId = `rope-loop-${useId()}`;

// Drawn in a 24 box: an open ring around the centre, the gap between its ends at the top right.
const C = 12;
const R = 8.1;
const GAP = 64;
const START = -90 + GAP / 2;
const END = START + 360 - GAP;
const at = (deg: number, r = R) => {
  const a = (deg * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};
const fix = (n: number) => n.toFixed(2);
const [sx, sy] = at(START);
const [ex, ey] = at(END);
const loop = `M${fix(sx)} ${fix(sy)} A${R} ${R} 0 1 1 ${fix(ex)} ${fix(ey)}`;
// The twist: slanted cuts across the rope, evenly round the ring (as in TugMark).
const cuts = Array.from({ length: 11 }, (_, i) => {
  const deg = START + 14 + i * ((END - START - 28) / 10);
  const [x1, y1] = at(deg - 7, R + 1.9);
  const [x2, y2] = at(deg + 7, R - 1.9);
  return `M${fix(x1)} ${fix(y1)}L${fix(x2)} ${fix(y2)}`;
}).join("");
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" class="animate-rope-spin shrink-0" aria-hidden="true">
    <defs>
      <mask :id="maskId" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="white" />
        <path :d="cuts" stroke="black" stroke-width="0.75" stroke-linecap="round" />
      </mask>
    </defs>
    <path :d="loop" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" :mask="`url(#${maskId})`" />
    <circle :cx="fix(sx)" :cy="fix(sy)" r="1.7" class="fill-primary" />
    <circle :cx="fix(ex)" :cy="fix(ey)" r="1.7" class="fill-primary" />
  </svg>
</template>
