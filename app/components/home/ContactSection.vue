<script setup lang="ts">
import { contactSchema } from '#shared/utils/messages'

const props = defineProps<{ site: Record<string, string> }>()

const state = reactive({ name: '', phone: '', message: '', website: '' })
const errors = ref<Record<string, string>>({})
const status = ref('')
const loading = ref(false)
const sent = ref(false)

const info = computed(() => [
  { label: 'نشانی', value: props.site.address },
  { label: 'تلفن', value: props.site.phone },
  { label: 'ایمیل', value: props.site.email },
  { label: 'ساعت کاری', value: props.site.hours }
].filter(item => item.value))

async function submit() {
  errors.value = {}
  status.value = ''
  const parsed = contactSchema.safeParse(state)
  if (!parsed.success) {
    for (const issue of parsed.error.issues) errors.value[String(issue.path[0])] = issue.message
    return
  }

  loading.value = true
  try {
    await $fetch('/api/contact', { method: 'POST', body: parsed.data })
    sent.value = true
  } catch (error) {
    status.value = (error as { data?: { message?: string } }).data?.message ?? 'ارسال ناموفق بود'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section id="contact" class="bg-cream-50 py-20 md:py-28 scroll-mt-16">
    <div class="container mx-auto px-5 md:px-8">
      <div class="text-center max-w-2xl mx-auto mb-14">
        <p class="text-mulberry-500 text-sm tracking-[.3em] mb-3 font-bold" data-reveal>
          تماس
        </p>
        <h2 class="font-display text-4xl md:text-5xl mb-5" data-reveal>
          {{ site.contactTitle }}
        </h2>
        <p class="leading-9 text-bark-700" data-reveal>
          {{ site.contactText }}
        </p>
      </div>

      <div class="grid lg:grid-cols-5 gap-10">
        <div class="lg:col-span-2 space-y-4">
          <div v-for="item in info" :key="item.label" class="bg-cream-100 border border-sand-300 rounded-2xl p-4">
            <b class="text-sm">{{ item.label }}</b>
            <p class="text-sm text-bark-700 leading-7">
              {{ item.value }}
            </p>
          </div>
          <a v-if="site.mapUrl" :href="site.mapUrl" target="_blank" rel="noopener" class="btn-ghost">دیدن روی نقشه</a>
        </div>

        <div class="lg:col-span-3 bg-cream-100 border border-sand-300 rounded-3xl p-6 md:p-10">
          <div v-if="sent" class="text-center py-16" role="status">
            <h3 class="font-display text-2xl mb-3">
              پیام شما رسید
            </h3>
            <p class="text-sm text-bark-700">
              سپاس از نوشتن‌تان؛ به‌زودی پاسخ می‌دهیم.
            </p>
          </div>
          <form v-else novalidate class="space-y-6" @submit.prevent="submit">
            <div>
              <label for="f-name" class="form-label">نام و نام خانوادگی</label>
              <input id="f-name" v-model="state.name" type="text" autocomplete="name" class="form-input">
              <p v-if="errors.name" class="field-error show">
                {{ errors.name }}
              </p>
            </div>
            <div>
              <label for="f-phone" class="form-label">شماره موبایل</label>
              <input id="f-phone" v-model="state.phone" type="tel" dir="ltr" autocomplete="tel" class="form-input text-right">
              <p v-if="errors.phone" class="field-error show">
                {{ errors.phone }}
              </p>
            </div>
            <div>
              <label for="f-msg" class="form-label">پیام شما</label>
              <textarea id="f-msg" v-model="state.message" rows="4" class="form-input resize-none" />
              <p v-if="errors.message" class="field-error show">
                {{ errors.message }}
              </p>
            </div>
            <input v-model="state.website" type="text" name="website" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true">
            <p v-if="status" class="field-error show" role="alert">
              {{ status }}
            </p>
            <button type="submit" class="btn-primary w-full justify-center" :disabled="loading">
              {{ loading ? 'در حال ارسال...' : 'فرستادن پیام' }}
            </button>
          </form>
        </div>
      </div>
    </div>
  </section>
</template>