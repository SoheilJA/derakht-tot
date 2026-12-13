<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => (props.error.status ?? props.error.statusCode) === 404)

useHead({ htmlAttrs: { lang: 'fa', dir: 'rtl' } })
useSeoMeta({ title: () => notFound.value ? 'صفحه پیدا نشد' : 'خطا', robots: 'noindex' })
</script>

<template>
  <main class="min-h-screen grid place-items-center bg-mulberry-900 text-cream-50 text-center p-6 font-body">
    <div>
      <h1 class="font-display text-6xl mb-4">
        {{ notFound ? '۴۰۴' : 'خطا' }}
      </h1>
      <p class="mb-8">
        {{ notFound ? 'این شاخه به جایی نمی‌رسد.' : 'مشکلی پیش آمد. کمی بعد دوباره تلاش کنید.' }}
      </p>
      <button type="button" class="btn-primary" @click="clearError({ redirect: '/' })">
        بازگشت به خانه
      </button>
    </div>
  </main>
</template>