<script setup lang="ts">
const { data: site } = await useSite()
useSeoMeta({
  title: () => site.value?.seoTitle,
  description: () => site.value?.seoDescription
})
</script>

<template>
  <header class="min-h-screen grid place-items-center bg-mulberry-900 text-center px-6">
    <h1 class="font-display text-7xl md:text-9xl text-cream-50">
      {{ site?.heroTitle }}
    </h1>
  </header>
</template>