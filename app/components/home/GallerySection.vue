<script setup lang="ts">
const props = defineProps<{ site: Record<string, string>, items: HomeItem[] }>()

const images = computed(() => props.items.filter(item => item.mediaId))
const index = ref(0)
const open = ref(false)
const current = computed(() => images.value[index.value])

function show(i: number) {
  index.value = i
  open.value = true
}
function move(step: number) {
  index.value = (index.value + step + images.value.length) % images.value.length
}
</script>

<template>
  <section v-if="images.length" id="gallery" class="bg-mulberry-900 py-20 md:py-24">
    <div class="container mx-auto px-5 md:px-8 mb-10">
      <p class="text-gold-500 text-sm tracking-[.3em] mb-3 font-bold" data-reveal>
        طبیعت و زندگی
      </p>
      <h2 class="font-display text-4xl md:text-5xl text-cream-50 mb-3" data-reveal>
        {{ site.galleryTitle }}
      </h2>
      <p class="text-cream-100/70 text-sm leading-7" data-reveal>
        {{ site.galleryText }}
      </p>
    </div>
    <ul class="slider-scroll flex gap-5 md:gap-8 overflow-x-auto snap-x snap-mandatory px-5 md:px-16">
      <li v-for="(item, i) in images" :key="item.id" class="shrink-0 w-[78vw] sm:w-[420px] snap-center">
        <button type="button" class="group relative block w-full h-[56vh] rounded-[26px] overflow-hidden cursor-pointer text-right" @click="show(i)">
          <img :src="`/media/${item.mediaId}`" :alt="item.title" loading="lazy" class="size-full object-cover transition-transform duration-700 group-hover:scale-110">
          <span class="absolute inset-x-0 bottom-0 p-5 pt-14 bg-linear-to-t from-black/80 to-transparent text-cream-50">
            <span class="block font-display text-2xl">{{ item.title }}</span>
            <span class="block text-sm text-cream-100/80">{{ item.body }}</span>
          </span>
        </button>
      </li>
    </ul>

    <UModal v-model:open="open" :title="current?.title" :ui="{ content: 'max-w-4xl' }">
      <template #body>
        <img v-if="current" :src="`/media/${current.mediaId}`" :alt="current.title" class="w-full max-h-[70vh] object-contain rounded-2xl">
        <div class="mt-4 flex justify-between">
          <UButton label="قبلی" color="neutral" variant="soft" @click="move(-1)" />
          <UButton label="بعدی" color="neutral" variant="soft" @click="move(1)" />
        </div>
      </template>
    </UModal>
  </section>
</template>