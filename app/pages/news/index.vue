<script setup lang="ts">
const route = useRoute()
const page = computed(() => Number(route.query.page) || 1)
const category = computed(() => String(route.query.category ?? ''))

const { data: site } = await useSite()
const { data } = await useFetch('/api/news', { query: { page, category } })

const link = (p: number, c = category.value) => ({
  path: '/news',
  query: { page: p > 1 ? p : undefined, category: c || undefined }
})

useSeoMeta({
  title: () => `اخبار | ${site.value?.siteName}`,
  description: () => `تازه‌ترین خبرهای روستای ${site.value?.siteName}`
})
const { origin } = useRequestURL()
useHead({ link: [{ rel: 'canonical', href: () => `${origin}${route.fullPath}` }] })
</script>

<template>
  <div>
    <PageHero kicker="اخبار روستا" :title="site?.newsTitle ?? 'اخبار'" />
    <div class="container mx-auto px-5 md:px-8 py-14">
      <div class="flex flex-wrap gap-2 mb-10">
        <NuxtLink :to="link(1, '')" class="chip" :class="!category && 'active'">همه</NuxtLink>
        <NuxtLink v-for="c in data?.categories" :key="c" :to="link(1, c)" class="chip" :class="category === c && 'active'">
          {{ c }}
        </NuxtLink>
      </div>

      <p v-if="!data?.items.length" class="text-center text-bark-700 py-16">
        هنوز خبری منتشر نشده است.
      </p>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <article v-for="item in data?.items" :key="item.id" class="bg-cream-50 border border-sand-300 rounded-[26px] overflow-hidden">
          <NuxtLink :to="`/news/${item.slug}`" class="group block">
            <div class="h-52 bg-sand-300 overflow-hidden">
              <img v-if="item.coverId" :src="`/media/${item.coverId}`" :alt="item.title" loading="lazy" class="size-full object-cover transition-transform duration-700 group-hover:scale-105">
            </div>
            <div class="p-5">
              <p class="text-xs text-bark-500 mb-2">
                {{ item.category }} · {{ faDate(item.publishedAt) }}
              </p>
              <h2 class="font-display text-xl mb-2 group-hover:text-mulberry-700">
                {{ item.title }}
              </h2>
              <p class="text-sm text-bark-700 leading-7">
                {{ item.summary }}
              </p>
            </div>
          </NuxtLink>
        </article>
      </div>

      <nav v-if="(data?.pages ?? 1) > 1" class="flex justify-center gap-2 mt-12" aria-label="صفحه‌بندی">
        <NuxtLink v-for="p in data?.pages" :key="p" :to="link(p)" class="pg-btn text-center" :class="p === page && 'active'">
          {{ p.toLocaleString('fa-IR') }}
        </NuxtLink>
      </nav>
    </div>
  </div>
</template>