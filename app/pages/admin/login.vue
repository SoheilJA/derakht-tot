<script setup lang="ts">
definePageMeta({ layout: false })
useSeoMeta({ title: 'ورود مدیر' })
useAdminTheme()

const state = reactive({ username: '', password: '' })
const loading = ref(false)
const toast = useToast()

async function onSubmit() {
  loading.value = true
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: state })
    await navigateTo('/admin')
  } catch (error) {
    const message = (error as { data?: { message?: string } }).data?.message
    toast.add({ title: message ?? 'خطا در ورود', color: 'error' })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="min-h-screen grid place-items-center p-4">
    <UCard class="w-full max-w-sm">
      <h1 class="text-xl font-bold mb-6">
        ورود به پنل
      </h1>
      <UForm
        :schema="loginSchema"
        :state="state"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField label="نام کاربری" name="username">
          <UInput v-model="state.username" dir="ltr" autocomplete="username" class="w-full" />
        </UFormField>
        <UFormField label="رمز عبور" name="password">
          <UInput v-model="state.password" type="password" dir="ltr" autocomplete="current-password" class="w-full" />
        </UFormField>
        <UButton type="submit" label="ورود" :loading="loading" block />
      </UForm>
    </UCard>
  </main>
</template>