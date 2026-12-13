<script setup lang="ts">
const { data: site } = await useSite()
const { data: items } = await useFetch('/api/elders')

useSeoMeta({
  title: () => `بزرگان | ${site.value?.siteName}`,
  description: () => `بزرگان و ریش‌سفیدان روستای ${site.value?.siteName}`
})
</script>

<template>
  <div>
    <PageHero kicker="بزرگان روستا" :title="site?.eldersTitle ?? 'بزرگان'" />
    <div class="container mx-auto px-5 md:px-8 py-14">
      <p v-if="!items?.length" class="text-center text-bark-700 py-16">
        هنوز موردی ثبت نشده است.
      </p>
      <ul class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        <li v-for="item in items" :key="item.id" class="text-center">
          <NuxtLink :to="`/elders/${item.slug}`" class="group block">
            <div class="arch max-w-[190px] aspect-[3/4] mx-auto overflow-hidden border-[3px] border-leaf-700 bg-sand-300 group-hover:border-gold-500">
              <img v-if="item.photoId" :src="`/media/${item.photoId}`" :alt="`${item.firstName} ${item.lastName}`" loading="lazy" class="size-full object-cover">
            </div>
            <h2 class="font-display text-xl mt-4 group-hover:text-mulberry-700">
              {{ item.firstName }} {{ item.lastName }}
            </h2>
            <p class="text-xs text-bark-700 mt-1">
              {{ item.title }}
            </p>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </div>
</template>