<script setup lang="ts">
const route = useRoute()
const progress = ref(0)
const marks = ref<number[]>([])
let frame = 0
let observer: ResizeObserver | undefined

const max = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight)

function update() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => progress.value = Math.min(1, window.scrollY / max()))
}

function measure() {
  marks.value = [...document.querySelectorAll('main section[id]')]
    .map(el => Math.min(1, (el.getBoundingClientRect().top + window.scrollY) / max()))
  update()
}

onMounted(() => {
  window.addEventListener('scroll', update, { passive: true })
  observer = new ResizeObserver(measure)
  observer.observe(document.body)
})
watch(() => route.path, () => nextTick(measure))
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', update)
  observer?.disconnect()
})
</script>

<template>
  <div class="fixed left-4 xl:left-6 top-1/2 -translate-y-1/2 z-40 h-[44vh] w-px hidden md:block pointer-events-none" aria-hidden="true">
    <div class="absolute inset-0 bg-bark-500/30" />
    <div class="absolute inset-y-0 -left-px w-[3px] rounded-full bg-bark-500 origin-top" :style="{ transform: `scaleY(${progress})` }" />
    <svg
      v-for="(mark, i) in marks"
      :key="i"
      viewBox="0 0 24 24"
      fill="currentColor"
      class="absolute -left-[7px] size-4 text-leaf-500 transition-transform duration-300"
      :class="progress >= mark ? 'scale-100' : 'scale-0'"
      :style="{ top: `calc(${mark * 100}% - 8px)` }"
    >
      <path d="M12 2C7 2 3 6.5 3 12c0 5 4 9.5 9 10 5-.5 9-5 9-10 0-5.5-4-10-9-10z" />
    </svg>
  </div>
</template>