<script setup lang="ts">
const route = useRoute()
const { data: site } = await useSite()
const open = ref(false)
const scrolled = ref(false)
const solid = computed(() => !open.value && (scrolled.value || route.path !== '/'))

const onScroll = () => {
  scrolled.value = window.scrollY > 40
}
const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') open.value = false
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})

watch(() => route.fullPath, () => {
  open.value = false
})
watch(open, (value) => {
  document.body.style.overflow = value ? 'hidden' : ''
})
</script>

<template>
  <nav
    class="fixed top-0 inset-x-0 transition-all duration-500"
    :class="[open ? 'z-[95]' : 'z-50', solid && 'bg-mulberry-900/90 backdrop-blur-md shadow-lg']"
    aria-label="ناوبری اصلی"
  >
    <div class="container mx-auto px-5 md:px-8 flex items-center justify-between transition-all" :class="solid ? 'py-2.5' : 'py-4'">
      <NuxtLink to="/" class="flex items-center gap-2.5 group">
        <SiteLogo />
        <span class="font-display text-2xl text-cream-50 group-hover:text-gold-500">{{ site?.siteName }}</span>
      </NuxtLink>
      <div class="hidden lg:flex items-center gap-6">
        <NuxtLink v-for="link in navLinks" :key="link.to" :to="link.to" class="py-2 px-1 text-sm text-cream-50/85 hover:text-cream-50">
          {{ link.label }}
        </NuxtLink>
      </div>
      <button
        type="button"
        class="lg:hidden size-11 flex flex-col items-center justify-center gap-1.5 rounded-xl border border-cream-50/25"
        :aria-label="open ? 'بستن منو' : 'باز کردن منو'"
        :aria-expanded="open"
        aria-controls="mobile-menu"
        @click="open = !open"
      >
        <span class="block w-5 h-0.5 bg-cream-50 transition-transform" :class="open && 'translate-y-2 rotate-45'" />
        <span class="block w-5 h-0.5 bg-cream-50 transition-transform" :class="open && '-rotate-45'" />
        <span class="block w-5 h-0.5 bg-cream-50 transition-opacity" :class="open && 'opacity-0'" />
      </button>
    </div>
  </nav>

  <Transition enter-active-class="transition-opacity duration-300" enter-from-class="opacity-0" leave-active-class="transition-opacity duration-200" leave-to-class="opacity-0">
    <div v-if="open" id="mobile-menu" class="fixed inset-0 z-[90] bg-mulberry-900 flex flex-col items-center justify-center gap-7 lg:hidden">
      <NuxtLink
        v-for="link in navLinks"
        :key="link.to"
        :to="link.to"
        class="font-display text-3xl text-cream-50 hover:text-gold-500"
        @click="open = false"
      >
        {{ link.label }}
      </NuxtLink>
    </div>
  </Transition>
</template>