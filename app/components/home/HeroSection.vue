<script setup lang="ts">
defineProps<{ site: Record<string, string> }>()

const stage = useTemplateRef<HTMLElement>('stage')
const ready = ref(false)
let dispose: (() => void) | undefined
let timer: ReturnType<typeof setTimeout> | undefined
let alive = true

async function start() {
  try {
    const { createHeroScene } = await import('~/lib/heroScene')
    if (!alive || !stage.value) return
    dispose = createHeroScene(stage.value)
    ready.value = true
  } catch (error) {
    // بدون WebGL همان تصویر پس‌زمینه می‌ماند
    console.warn(error)
  }
}

onMounted(() => {
  const capable = window.matchMedia('(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches
    && navigator.hardwareConcurrency > 2
  // بعد از نمایش صفحه بارگذاری می‌شود تا سرعت اولیه آسیب نبیند
  if (capable) timer = setTimeout(start, 1200)
})

onBeforeUnmount(() => {
  alive = false
  clearTimeout(timer)
  dispose?.()
})
</script>

<template>
  <header class="relative min-h-svh flex items-center justify-center overflow-hidden bg-linear-to-b from-mulberry-900 via-mulberry-700 to-mulberry-500">
    <img
      v-if="site.heroImage"
      :src="`/media/${site.heroImage}`"
      alt=""
      fetchpriority="high"
      class="absolute inset-0 size-full object-cover"
    >
    <div ref="stage" class="absolute inset-0 transition-opacity duration-1000" :class="ready ? 'opacity-100' : 'opacity-0'" aria-hidden="true" />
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