<script setup lang="ts">
defineProps<{ site: Record<string, string> }>()
</script>

<template>
  <header class="relative min-h-svh flex items-center justify-center overflow-hidden bg-mulberry-900">
    <img
      v-if="site.heroImage"
      :src="`/media/${site.heroImage}`"
      alt=""
      fetchpriority="high"
      class="absolute inset-0 size-full object-cover"
    >
    <div class="absolute inset-0 bg-mulberry-900/45" />
    <div class="relative text-center px-6 pt-24 pb-16">
      <p class="text-gold-500 tracking-[.4em] text-xs md:text-sm mb-6">
        {{ site.heroKicker }}
      </p>
      <h1 class="font-display text-[22vw] md:text-[10rem] leading-[1.1] text-cream-50">
        {{ site.heroTitle }}
      </h1>
      <p class="mt-6 text-cream-100 text-base md:text-2xl font-light max-w-xl mx-auto leading-9">
        {{ site.heroSubtitle }}
      </p>
      <div class="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
        <NuxtLink to="/#about" class="btn-primary">کشف روستا</NuxtLink>
        <NuxtLink to="/family-tree" class="btn-ghost on-dark">شجره‌نامه سه‌بعدی</NuxtLink>
      </div>
    </div>
  </header>
</template>