<script setup lang="ts">
// A step done: a loop draws itself closed and a tick lands in it, with a small pop. The setup
// checklist shows one per finished line. Under reduced motion it just appears (style.css).
withDefaults(defineProps<{ size?: number; delay?: number }>(), { size: 16, delay: 0 });
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 16 16"
    class="animate-knot-pop shrink-0 text-accent-teal"
    :style="{ animationDelay: `${delay}ms` }"
    aria-hidden="true"
  >
    <circle
      cx="8"
      cy="8"
      r="6.2"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      transform="rotate(-90 8 8)"
      class="animate-knot-draw"
      :style="{ '--knot-len': 39, animationDelay: `${delay}ms` }"
    />
    <path
      d="M5 8.3L7.2 10.4L11.2 5.9"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="animate-knot-draw"
      :style="{ '--knot-len': 10, animationDelay: `${delay + 160}ms` }"
    />
  </svg>
</template>
