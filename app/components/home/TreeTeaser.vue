<script setup lang="ts">
defineProps<{ site: Record<string, string> }>()
</script>

<template>
  <section class="bg-mulberry-900 py-28 md:py-40 text-center">
    <div class="container mx-auto px-5 md:px-8">
      <p class="text-gold-500 text-sm tracking-[.3em] mb-4 font-bold" data-reveal>
        شجره‌نامه روستا
      </p>
      <h2 class="font-display text-4xl md:text-6xl text-cream-50 leading-tight mb-6" data-reveal>
        {{ site.treeTitle }}
      </h2>
      <p class="leading-9 text-cream-100/80 max-w-xl mx-auto mb-10" data-reveal>
        {{ site.treeText }}
      </p>
      <NuxtLink to="/family-tree" class="btn-primary">ورود به شجره‌نامه سه‌بعدی</NuxtLink>
    </div>
  </section>
</template>