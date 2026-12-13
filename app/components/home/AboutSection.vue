<script setup lang="ts">
defineProps<{
  site: Record<string, string>;
  facts: HomeItem[];
  stats: HomeItem[];
}>();

const collage = [
  { key: "aboutImage1", class: "top-0 right-0 w-[60%] h-[75%] blob-a" },
  { key: "aboutImage2", class: "bottom-0 left-0 w-[50%] h-[55%] blob-b" },
  {
    key: "aboutImage3",
    class: "bottom-24 left-[36%] w-[32%] h-[38%] leaf-mask hidden md:block",
  },
];
</script>

<template>
  <section
    id="about"
    class="bg-cream-50 py-20 md:py-28 overflow-hidden scroll-mt-16"
  >
    <div
      class="container mx-auto px-5 md:px-8 grid md:grid-cols-2 gap-14 items-center"
    >
      <div class="relative h-[420px] md:h-[520px]">
        <template v-for="(image, i) in collage" :key="image.key">
          <figure
            v-if="site[image.key]"
            class="absolute overflow-hidden shadow-2xl"
            :class="image.class"
          >
            <img
              :src="`/media/${site[image.key]}`"
              :alt="`${site.siteName}، تصویر ${i + 1}`"
              loading="lazy"
              class="size-full object-cover"
            />
          </figure>
        </template>
      </div>
      <div>
        <p
          class="text-leaf-700 text-sm tracking-[.3em] mb-3 font-bold"
          data-reveal
        >
          درباره روستا
        </p>
        <h2
          class="font-display text-4xl md:text-5xl text-mulberry-900 leading-tight mb-6"
          data-reveal
        >
          {{ site.aboutTitle }}
        </h2>
        <p class="leading-9 text-bark-700 mb-4" data-reveal>
          {{ site.aboutText1 }}
        </p>
        <p class="leading-9 text-bark-700" data-reveal>
          {{ site.aboutText2 }}
        </p>
        <ul class="mt-8 space-y-4">
          <li
            v-for="fact in facts"
            :key="fact.id"
            class="flex items-start gap-3"
            data-reveal
          >
            <span
              class="shrink-0 size-10 rounded-full bg-leaf-900 text-leaf-300 flex items-center justify-center"
            >
              <ContentIcon :name="fact.icon" class="size-5" />
            </span>
            <div>
              <b class="block">{{ fact.title }}</b>
              <span class="text-sm text-bark-700 leading-7">{{
                fact.body
              }}</span>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <dl
      class="container mx-auto px-5 md:px-8 mt-16 grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6"
    >
      <div
        v-for="stat in stats"
        :key="stat.id"
        class="flex flex-col-reverse bg-cream-100 border border-sand-300 rounded-3xl px-4 py-6 text-center"
        data-reveal
      >
        <dt class="text-xs md:text-sm text-bark-700 mt-1">
          {{ stat.title }}
        </dt>
        <dd class="font-display text-3xl md:text-4xl text-mulberry-700">
          {{ stat.value?.toLocaleString("fa-IR") }}
          <span class="text-lg font-body">{{ stat.suffix }}</span>
        </dd>
      </div>
    </dl>
  </section>
</template>
