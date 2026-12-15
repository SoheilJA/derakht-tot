<script setup lang="ts">
const props = defineProps<{ site: Record<string, string>, items: HomeItem[] }>()

const images = computed(() => props.items.filter(item => item.mediaId))
const index = ref(0)
const open = ref(false)
const current = computed(() => images.value[index.value])

function show(i: number) {
  index.value = i
  open.value = true
}
function move(step: number) {
  index.value = (index.value + step + images.value.length) % images.value.length
}
function onKey(e: KeyboardEvent) {
  if (!open.value) return
  if (e.key === 'ArrowLeft') move(1)
  if (e.key === 'ArrowRight') move(-1)
}

// اسکرول قفل‌شونده: اسکرول عمودی، گالری را افقی حرکت می‌دهد (فقط دسکتاپ)
const section = useTemplateRef<HTMLElement>('section')
const track = useTemplateRef<HTMLElement>('track')
const pinned = ref(false)
const distance = ref(0)
let frame = 0
let observer: ResizeObserver | undefined

function update() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => {
    if (!track.value || !section.value) return
    const progress = pinned.value ? Math.min(1, Math.max(0, -section.value.getBoundingClientRect().top / distance.value)) : 0
    track.value.style.transform = pinned.value ? `translate3d(${progress * distance.value}px, 0, 0)` : ''
  })
}

function measure() {
  const el = track.value
  if (!el) return
  const first = el.firstElementChild
  const last = el.lastElementChild
  const allowed = window.matchMedia('(min-width: 768px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)').matches
  if (!allowed || !first || !last) {
    pinned.value = false
  } else {
    const padding = parseFloat(getComputedStyle(el).paddingRight) * 2
    distance.value = Math.round(first.getBoundingClientRect().right - last.getBoundingClientRect().left + padding - el.clientWidth)
    pinned.value = distance.value > 0
    el.scrollLeft = 0
  }
  update()
}

// با کیبورد، کارت انتخاب‌شده به داخل صفحه آورده می‌شود
function reveal(event: FocusEvent, i: number) {
  if (!pinned.value || !section.value || !(event.target as HTMLElement).matches(':focus-visible')) return
  const top = section.value.getBoundingClientRect().top + window.scrollY
  window.scrollTo({ top: top + distance.value * (i / Math.max(1, images.value.length - 1)) })
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', measure)
  if (!track.value) return
  observer = new ResizeObserver(measure)
  observer.observe(track.value)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('scroll', update)
  window.removeEventListener('resize', measure)
  observer?.disconnect()
})
</script>

<template>
  <section
    v-if="images.length"
    id="gallery"
    ref="section"
    class="bg-mulberry-900"
    :style="pinned ? { height: `calc(100vh + ${distance}px)` } : undefined"
  >
    <div :class="pinned ? 'sticky top-0 h-screen overflow-clip flex flex-col justify-center pt-16' : 'py-20 md:py-24'">
      <div class="container mx-auto px-5 md:px-8 mb-8">
        <p class="text-gold-500 text-sm tracking-[.3em] mb-3 font-bold" data-reveal>
          طبیعت و زندگی
        </p>
        <h2 class="font-display text-4xl md:text-5xl text-cream-50 mb-3" data-reveal>
          {{ site.galleryTitle }}
        </h2>
        <p class="text-cream-100/70 text-sm leading-7" data-reveal>
          {{ site.galleryText }}
        </p>
      </div>
      <ul
        ref="track"
        class="flex gap-5 md:gap-8 px-5 md:px-16"
        :class="pinned ? 'will-change-transform' : 'slider-scroll overflow-x-auto snap-x snap-mandatory'"
      >
        <li v-for="(item, i) in images" :key="item.id" class="shrink-0 w-[78vw] sm:w-[420px] snap-center">
          <button
            type="button"
            class="group relative block w-full h-[52vh] rounded-[26px] overflow-hidden cursor-pointer text-right"
            @click="show(i)"
            @focus="reveal($event, i)"
          >
            <img :src="`/media/${item.mediaId}`" :alt="item.title" loading="lazy" class="size-full object-cover transition-transform duration-700 group-hover:scale-110">
            <span class="absolute inset-x-0 bottom-0 p-5 pt-14 bg-linear-to-t from-black/80 to-transparent text-cream-50">
              <span class="block font-display text-2xl">{{ item.title }}</span>
              <span class="block text-sm text-cream-100/80">{{ item.body }}</span>
            </span>
          </button>
        </li>
      </ul>
    </div>

    <UModal v-model:open="open" :title="current?.title" :ui="{ content: 'max-w-4xl' }">
      <template #body>
        <img v-if="current" :src="`/media/${current.mediaId}`" :alt="current.title" class="w-full max-h-[70vh] object-contain rounded-2xl">
        <div class="mt-4 flex justify-between">
          <UButton label="قبلی" color="neutral" variant="soft" @click="move(-1)" />
          <UButton label="بعدی" color="neutral" variant="soft" @click="move(1)" />
        </div>
      </template>
    </UModal>
  </section>
</template>