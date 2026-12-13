<script setup lang="ts">
import { fa_ir } from '@nuxt/ui/locale'

useHead({
  htmlAttrs: { lang: 'fa', dir: 'rtl' },
  meta: [{ name: 'theme-color', content: '#2B0A1F' }],
  link: [{ rel: 'preload', href: '/fonts/vazirmatn-arabic.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' }]
})
</script>

<template>
  <UApp :locale="fa_ir">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>