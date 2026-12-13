<script setup lang="ts">
defineProps<{ kicker: string, title: string }>()
</script>

<template>
  <header class="bg-mulberry-900 pt-32 pb-16 text-center px-5">
    <p class="text-gold-500 text-sm tracking-[.3em] mb-3 font-bold">
      {{ kicker }}
    </p>
    <h1 class="font-display text-4xl md:text-6xl text-cream-50 leading-tight">
      {{ title }}
    </h1>
  </header>
</template>