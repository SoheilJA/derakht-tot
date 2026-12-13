<script setup lang="ts">
interface ElderItem {
  id: number
  slug: string
  firstName: string
  lastName: string
  title: string
  photoId: number | null
}

defineProps<{ site: Record<string, string>, items: ElderItem[] }>()

const slider = ref<HTMLElement>()
const scroll = (left: number) => slider.value?.scrollBy({ left, behavior: 'smooth' })
</script>

<template>
  <section v-if="items.length" class="bg-cream-100 py-20 md:py-28">
    <div class="container mx-auto px-5 md:px-8 mb-10 flex items-end justify-between flex-wrap gap-4">
      <div>
        <p class="text-leaf-700 text-sm tracking-[.3em] mb-3 font-bold" data-reveal>
          بزرگان روستا
        </p>
        <h2 class="font-display text-4xl md:text-5xl" data-reveal>
          {{ site.eldersTitle }}
        </h2>
      </div>
      <NuxtLink to="/elders" class="btn-ghost">همه بزرگان</NuxtLink>
    </div>

    <ul ref="slider" class="slider-scroll flex gap-6 overflow-x-auto snap-x snap-mandatory px-5 md:px-8 pb-6">
      <li v-for="item in items" :key="item.id" class="shrink-0 w-[210px] md:w-[240px] snap-center text-center">
        <NuxtLink :to="`/elders/${item.slug}`" class="group block">
          <div class="arch w-[170px] h-[220px] mx-auto overflow-hidden border-[3px] border-leaf-700 bg-sand-300 shadow-lg group-hover:border-gold-500">
            <img v-if="item.photoId" :src="`/media/${item.photoId}`" :alt="`${item.firstName} ${item.lastName}`" loading="lazy" class="size-full object-cover">
          </div>
          <h3 class="font-display text-xl mt-4 group-hover:text-mulberry-700">
            {{ item.firstName }} {{ item.lastName }}
          </h3>
          <p class="text-xs text-bark-700 mt-1">
            {{ item.title }}
          </p>
        </NuxtLink>
      </li>
    </ul>

    <div class="flex gap-3 justify-center mt-2">
      <button type="button" class="slider-arrow" aria-label="قبلی" @click="scroll(280)">
        <UIcon name="i-lucide-chevron-right" class="size-5" />
      </button>
      <button type="button" class="slider-arrow" aria-label="بعدی" @click="scroll(-280)">
        <UIcon name="i-lucide-chevron-left" class="size-5" />
      </button>
    </div>
  </section>
</template>