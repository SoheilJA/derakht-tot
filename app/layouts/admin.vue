<script setup lang="ts">
const { user, clear } = useUserSession();
const dark = useAdminTheme();

const links = [
  { label: "داشبورد", to: "/admin", icon: "i-lucide-layout-dashboard" },
  { label: "ادمین‌ها", to: "/admin/admins", icon: "i-lucide-users" },
  { label: "تصاویر", to: "/admin/media", icon: "i-lucide-image" },
  { label: "محتوا", to: "/admin/content", icon: "i-lucide-layers" },
  { label: "اخبار", to: "/admin/news", icon: "i-lucide-newspaper" },
  { label: "شجره‌نامه", to: "/admin/people", icon: "i-lucide-git-fork" },
  { label: "بزرگان", to: "/admin/elders", icon: "i-lucide-award" },
  { label: "پیام‌ها", to: "/admin/messages", icon: "i-lucide-mail" },
  { label: "تنظیمات", to: "/admin/settings", icon: "i-lucide-settings" },
];

async function logout() {
  await $fetch("/api/auth/logout", { method: "POST" });
  await clear();
  await navigateTo("/admin/login");
}
</script>

<template>
  <div class="min-h-screen">
    <header class="border-b border-default">
      <UContainer class="flex flex-wrap items-center gap-2 py-3">
        <UButton
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          :label="link.label"
          :icon="link.icon"
          color="neutral"
          variant="ghost"
          exact
          active-variant="soft"
        />
        <span class="ms-auto text-sm text-muted">{{ user?.name }}</span>
        <UButton
          :icon="dark ? 'i-lucide-sun' : 'i-lucide-moon'"
          :aria-label="dark ? 'تم روشن' : 'تم تاریک'"
          color="neutral"
          variant="ghost"
          @click="dark = !dark"
        />
        <UButton
          label="خروج"
          icon="i-lucide-log-out"
          color="error"
          variant="ghost"
          @click="logout"
        />
      </UContainer>
    </header>
    <UContainer class="py-6">
      <slot />
    </UContainer>
  </div>
</template>
