<script setup lang="ts">
defineProps<{ site: Record<string, string>, items: HomeItem[] }>()
</script>

<template>
  <section v-if="items.length" id="history" class="bg-cream-50 py-20 md:py-28 scroll-mt-16">
    <div class="container mx-auto px-5 md:px-8">
      <div class="text-center max-w-2xl mx-auto mb-16">
        <p class="text-mulberry-500 text-sm tracking-[.3em] mb-3 font-bold" data-reveal>
          تاریخچه
        </p>
        <h2 class="font-display text-4xl md:text-5xl mb-5" data-reveal>
          {{ site.historyTitle }}
        </h2>
        <p class="leading-9 text-bark-700" data-reveal>
          {{ site.historyText }}
        </p>
      </div>

      <ol class="relative before:absolute before:inset-y-0 before:right-2 md:before:right-1/2 before:w-1.5 before:rounded-full before:bg-bark-500">
        <li v-for="(item, i) in items" :key="item.id" class="flex mb-10 md:mb-16" :class="i % 2 ? 'md:justify-end' : 'md:justify-start'">
          <article class="relative w-full md:w-[45%] ms-10 md:ms-0 bg-cream-50 border border-sand-300 rounded-[26px] p-6 shadow-lg" data-reveal>
            <p v-if="item.year" class="font-display text-4xl text-mulberry-500">
              {{ item.year.toLocaleString('fa-IR', { useGrouping: false }) }}
            </p>
            <h3 class="font-display text-2xl mb-2">
              {{ item.title }}
            </h3>
            <p class="text-bark-700 leading-8">
              {{ item.body }}
            </p>
            <img v-if="item.mediaId" :src="`/media/${item.mediaId}`" :alt="item.title" loading="lazy" class="mt-4 w-full h-48 object-cover rounded-2xl">
          </article>
        </li>
      </ol>
    </div>
  </section>
</template>