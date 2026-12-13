<script setup lang="ts">
const route = useRoute()
const { data: site } = await useSite()
const { data: elder, error } = await useFetch(`/api/elders/${route.params.slug}`)
if (error.value || !elder.value) throw createError({ statusCode: 404, fatal: true })

const name = `${elder.value.firstName} ${elder.value.lastName}`
const { origin } = useRequestURL()
const image = elder.value.photoId ? `${origin}/media/${elder.value.photoId}` : undefined
const description = `${name}، ${elder.value.title}`

const facts = [
  { label: 'سال تولد', value: faYear(elder.value.birthYear) },
  { label: 'سال وفات', value: faYear(elder.value.deathYear) },
  { label: 'محل تولد', value: elder.value.birthplace },
  { label: 'پیشه', value: elder.value.profession }
].filter(f => f.value)

useSeoMeta({
  title: `${name} | ${site.value?.siteName}`,
  description,
  ogTitle: name,
  ogDescription: description,
  ogType: 'profile',
  ogImage: image
})
useHead({
  script: [jsonLd({ '@context': 'https://schema.org', '@type': 'Person', name, 'jobTitle': elder.value.title, image })]
})
</script>

<template>
  <article v-if="elder">
    <PageHero :kicker="elder.title" :title="name" />
    <div class="max-w-3xl mx-auto px-5 py-12 space-y-12">
      <div class="text-center">
        <img v-if="elder.photoId" :src="`/media/${elder.photoId}`" :alt="name" fetchpriority="high" class="arch w-56 h-72 object-cover mx-auto border-[3px] border-leaf-700">
        <dl class="mt-6 flex flex-wrap justify-center gap-3">
          <div v-for="f in facts" :key="f.label" class="chip">
            <dt class="text-bark-500">
              {{ f.label }}:
            </dt>
            <dd>{{ f.value }}</dd>
          </div>
        </dl>
      </div>

      <div v-if="elder.bioHtml" class="prose-village" v-html="elder.bioHtml" />

      <section v-if="elder.achievements.length">
        <h2 class="font-display text-3xl text-mulberry-700 mb-5">
          دستاوردها
        </h2>
        <ul class="space-y-4">
          <li v-for="a in elder.achievements" :key="a.title" class="bg-cream-100 rounded-2xl p-5">
            <h3 class="font-bold">
              {{ a.title }}
            </h3>
            <p class="text-sm text-bark-700 leading-8">
              {{ a.description }}
            </p>
          </li>
        </ul>
      </section>

      <section v-if="elder.quotes.length" class="space-y-4">
        <blockquote v-for="q in elder.quotes" :key="q" class="quote-card leading-9">
          {{ q }}
        </blockquote>
      </section>

      <section v-if="elder.gallery.length">
        <h2 class="font-display text-3xl text-mulberry-700 mb-5">
          گالری
        </h2>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
          <img v-for="(id, i) in elder.gallery" :key="id" :src="`/media/${id}`" :alt="`${name}، تصویر ${i + 1}`" loading="lazy" class="aspect-square w-full object-cover rounded-2xl">
        </div>
      </section>

      <section v-if="elder.relatives.length">
        <h2 class="font-display text-3xl text-mulberry-700 mb-5">
          خویشاوندان
        </h2>
        <ul class="flex flex-wrap gap-3">
          <li v-for="(r, i) in elder.relatives" :key="i" class="chip">
            <NuxtLink v-if="r.personId" :to="{ path: '/family-tree', query: { person: r.personId } }">
              {{ r.name }}
            </NuxtLink>
            <span v-else>{{ r.name }}</span>
            <span class="text-bark-500">({{ r.relation }})</span>
          </li>
        </ul>
      </section>

      <NuxtLink to="/elders" class="btn-ghost">همه بزرگان</NuxtLink>
    </div>
  </article>
</template>