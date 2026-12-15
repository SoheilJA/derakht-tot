<script setup lang="ts">
const props = defineProps<{ value: number }>()

// مقدار نهایی در HTML سرور می‌ماند تا برای سئو دیده شود
const shown = ref(props.value)
const el = useTemplateRef<HTMLElement>('el')
let observer: IntersectionObserver | undefined
let frame = 0

onMounted(() => {
  if (!el.value || el.value.getBoundingClientRect().top < window.innerHeight) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  shown.value = 0
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    observer?.disconnect()
    let start = 0
    const step = (time: number) => {
      start ||= time
      const t = Math.min(1, (time - start) / 1600)
      shown.value = Math.round(props.value * (1 - (1 - t) ** 3))
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  })
  observer.observe(el.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
})
</script>

<template>
  <span ref="el">{{ shown.toLocaleString('fa-IR') }}</span>
</template>