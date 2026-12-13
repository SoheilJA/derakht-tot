<script setup lang="ts">
interface NewsItem {
  id: number
  slug: string
  title: string
  summary: string
  category: string
  coverId: number | null
  publishedAt: string | Date | null
}

defineProps<{ site: Record<string, string>, items: NewsItem[] }>()

const date = (value: string | Date | null) =>
  value ? new Date(value).toLocaleDateString('fa-IR', { timeZone: 'Asia/Tehran' }) : ''
</script>

<template>
  <section v-if="items.length" class="bg-cream-50 py-20 md:py-28">
    <div class="container mx-auto px-5 md:px-8">
      <div class="flex items-end justify-between flex-wrap gap-4 mb-10">
        <div>
          <p class="text-mulberry-500 text-sm tracking-[.3em] mb-3 font-bold" data-reveal>
            اخبار روستا
          </p>
          <h2 class="font-display text-4xl md:text-5xl" data-reveal>
            {{ site.newsTitle }}
          </h2>
        </div>
        <NuxtLink to="/news" class="btn-ghost">همه اخبار</NuxtLink>
      </div>

      <div class="grid md:grid-cols-3 gap-6">
        <NuxtLink
          v-for="(item, i) in items"
          :key="item.id"
          :to="`/news/${item.slug}`"
          class="group relative min-h-60 rounded-[26px] overflow-hidden bg-mulberry-900 shadow-xl flex items-end"
          :class="i === 0 && 'md:col-span-2 md:row-span-2 min-h-90'"
          data-reveal
        >
          <img v-if="item.coverId" :src="`/media/${item.coverId}`" :alt="item.title" loading="lazy" class="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105">
          <div class="absolute inset-0 bg-linear-to-t from-mulberry-900 via-mulberry-900/40 to-transparent" />
          <div class="relative p-5 md:p-6 text-cream-50">
            <div class="flex items-center gap-2 mb-2 text-xs">
              <span class="bg-gold-500 text-mulberry-900 font-bold px-2.5 py-0.5 rounded-full">{{ item.category }}</span>
              <span class="text-cream-100/80">{{ date(item.publishedAt) }}</span>
            </div>
            <h3 class="font-display leading-snug" :class="i === 0 ? 'text-2xl md:text-3xl' : 'text-xl'">
              {{ item.title }}
            </h3>
            <p v-if="i === 0" class="hidden md:block text-sm text-cream-100/80 mt-2 leading-7">
              {{ item.summary }}
            </p>
          </div>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>