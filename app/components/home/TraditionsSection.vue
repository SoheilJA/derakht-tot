<script setup lang="ts">
defineProps<{ site: Record<string, string>, items: HomeItem[] }>()
</script>

<template>
  <section v-if="items.length" id="traditions" class="bg-leaf-900 py-20 md:py-28">
    <div class="container mx-auto px-5 md:px-8">
      <div class="text-center mb-14">
        <p class="text-leaf-300 text-sm tracking-[.3em] mb-3 font-bold" data-reveal>
          سنت‌ها و محصولات
        </p>
        <h2 class="font-display text-4xl md:text-5xl text-cream-50 mb-5" data-reveal>
          {{ site.traditionsTitle }}
        </h2>
        <p class="leading-9 text-cream-100/70 max-w-xl mx-auto" data-reveal>
          {{ site.traditionsText }}
        </p>
      </div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <article v-for="item in items" :key="item.id" class="group border border-leaf-700 rounded-[26px] p-6 text-center" data-reveal>
          <div class="size-16 mx-auto mb-4 rounded-full bg-mulberry-900 border border-gold-500/30 text-gold-500 flex items-center justify-center transition-transform duration-500 group-hover:rotate-12">
            <ContentIcon :name="item.icon" class="size-8" />
          </div>
          <h3 class="font-display text-2xl text-cream-50 mb-2">
            {{ item.title }}
          </h3>
          <p class="text-sm text-cream-100/70 leading-7">
            {{ item.body }}
          </p>
        </article>
      </div>
    </div>
  </section>
</template>