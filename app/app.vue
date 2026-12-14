<script setup lang="ts">
import { fa_ir } from '@nuxt/ui/locale'

const route = useRoute()
const { origin } = useRequestURL()
const { data: site } = await useSite()
const url = computed(() => `${origin}${route.path}`)

useHead({
  htmlAttrs: { lang: 'fa', dir: 'rtl' },
  meta: [{ name: 'theme-color', content: '#2B0A1F' }],
  link: [
    { rel: 'canonical', href: url },
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    { rel: 'preload', href: '/fonts/vazirmatn-arabic.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' }
  ]
})

useSeoMeta({
  ogUrl: url,
  ogSiteName: () => site.value?.siteName,
  ogLocale: 'fa_IR',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <UApp :locale="fa_ir">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>