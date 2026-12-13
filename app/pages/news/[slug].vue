<script setup lang="ts">
const route = useRoute()
const { data: site } = await useSite()
const { data: item, error } = await useFetch(`/api/news/${route.params.slug}`)
if (error.value || !item.value) throw createError({ statusCode: 404, fatal: true })

const { origin } = useRequestURL()
const image = item.value.coverId ? `${origin}/media/${item.value.coverId}` : undefined
const minutes = Math.max(1, Math.ceil(item.value.contentHtml.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 200))

useSeoMeta({
  title: `${item.value.title} | ${site.value?.siteName}`,
  description: item.value.summary,
  ogTitle: item.value.title,
  ogDescription: item.value.summary,
  ogType: 'article',
  ogImage: image
})
useHead({
  script: [jsonLd({
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    'headline': item.value.title,
    'datePublished': item.value.publishedAt,
    'author': { '@type': 'Person', 'name': item.value.author },
    'image': image
  })]
})
</script>

<template>
  <article v-if="item">
    <PageHero :kicker="item.category" :title="item.title" />
    <div class="max-w-3xl mx-auto px-5 py-12">
      <p class="text-sm text-bark-500 mb-8">
        {{ item.author }} · {{ faDate(item.publishedAt) }} · {{ minutes.toLocaleString('fa-IR') }} دقیقه مطالعه
      </p>
      <img v-if="item.coverId" :src="`/media/${item.coverId}`" :alt="item.title" fetchpriority="high" class="w-full rounded-3xl mb-8">
      <div class="prose-village" v-html="item.contentHtml" />
      <NuxtLink to="/news" class="btn-ghost mt-12">همه اخبار</NuxtLink>
    </div>
  </article>
</template>