<script setup lang="ts">
const { data: site } = await useSite()
const year = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric' }).format(new Date())

const socials = computed(() => [
  { label: 'تلگرام', href: site.value?.telegram, icon: 'i-lucide-send' },
  { label: 'اینستاگرام', href: site.value?.instagram, icon: 'i-lucide-camera' },
  { label: 'واتساپ', href: site.value?.whatsapp, icon: 'i-lucide-message-circle' },
  { label: 'ایمیل', href: site.value?.email && `mailto:${site.value.email}`, icon: 'i-lucide-mail' }
].filter(s => s.href))
</script>

<template>
  <footer class="bg-leaf-900 text-cream-100">
    <div class="kilim-band" />
    <div class="container mx-auto px-5 md:px-8 py-14 grid md:grid-cols-4 gap-10">
      <div class="md:col-span-2">
        <div class="flex items-center gap-2.5 mb-4">
          <SiteLogo />
          <span class="font-display text-2xl">{{ site?.siteName }}</span>
        </div>
        <p class="text-cream-100/70 text-sm leading-8 max-w-md">
          {{ site?.footerText }}
        </p>
        <div class="flex gap-3 mt-6">
          <a
            v-for="s in socials"
            :key="s.label"
            :href="s.href"
            :aria-label="s.label"
            target="_blank"
            rel="noopener"
            class="size-10 rounded-full border border-cream-100/20 flex items-center justify-center hover:bg-mulberry-500"
          >
            <UIcon :name="s.icon" class="size-4" />
          </a>
        </div>
      </div>
      <div>
        <h2 class="font-display text-lg text-gold-500 mb-4">
          دسترسی سریع
        </h2>
        <ul class="space-y-3 text-sm">
          <li v-for="link in navLinks.slice(0, 5)" :key="link.to">
            <NuxtLink :to="link.to" class="hover:text-gold-500">
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </div>
      <div>
        <h2 class="font-display text-lg text-gold-500 mb-4">
          تماس
        </h2>
        <ul class="space-y-3 text-sm text-cream-100/70 leading-7">
          <li v-if="site?.address">
            {{ site.address }}
          </li>
          <li v-if="site?.phone" dir="ltr" class="text-right">
            {{ site.phone }}
          </li>
          <li v-if="site?.email">
            {{ site.email }}
          </li>
        </ul>
      </div>
    </div>

    <div class="border-t border-cream-100/10">
      <div class="container mx-auto px-5 md:px-8 py-6 text-center text-xs leading-7 text-cream-100/70">
        <p>
          © {{ year }} · طراحی و توسعه توسط
          <a href="https://pixoria.ir" target="_blank" rel="noopener" class="font-bold text-gold-500 hover:underline">پیکسوریا</a>
        </p>
        <p>ایده‌ی شما را دانه‌به‌دانه می‌کاریم و پیکسل‌به‌پیکسل به بار می‌نشانیم.</p>
      </div>
    </div>
  </footer>
</template>