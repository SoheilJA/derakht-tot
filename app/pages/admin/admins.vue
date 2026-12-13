<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'ادمین‌ها' })

const { user } = useUserSession()
const toast = useToast()
const { data: admins, refresh } = await useFetch('/api/admin/admins')

const state = reactive({ name: '', username: '', password: '' })
const loading = ref(false)

function showError(error: unknown) {
  const message = (error as { data?: { message?: string } }).data?.message
  toast.add({ title: message ?? 'خطایی رخ داد', color: 'error' })
}

async function addAdmin() {
  loading.value = true
  try {
    await $fetch('/api/admin/admins', { method: 'POST', body: state })
    Object.assign(state, { name: '', username: '', password: '' })
    await refresh()
    toast.add({ title: 'ادمین اضافه شد', color: 'success' })
  } catch (error) {
    showError(error)
  } finally {
    loading.value = false
  }
}

async function removeAdmin(id: number, name: string) {
  if (!confirm(`«${name}» حذف شود؟`)) return
  try {
    await $fetch(`/api/admin/admins/${id}`, { method: 'DELETE' })
    await refresh()
  } catch (error) {
    showError(error)
  }
}
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-2">
    <UCard>
      <h2 class="font-bold mb-4">
        فهرست ادمین‌ها
      </h2>
      <ul class="divide-y divide-default">
        <li v-for="admin in admins" :key="admin.id" class="flex items-center gap-3 py-3">
          <div>
            <p>{{ admin.name }}</p>
            <p class="text-sm text-muted">
              {{ admin.username }} · {{ new Date(admin.createdAt).toLocaleDateString('fa-IR') }}
            </p>
          </div>
          <UButton
            v-if="admin.id !== user?.id"
            class="ms-auto"
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            aria-label="حذف"
            @click="removeAdmin(admin.id, admin.name)"
          />
        </li>
      </ul>
    </UCard>

    <UCard>
      <h2 class="font-bold mb-4">
        افزودن ادمین
      </h2>
      <UForm
        :schema="adminSchema"
        :state="state"
        class="space-y-4"
        @submit="addAdmin"
      >
        <UFormField label="نام" name="name">
          <UInput v-model="state.name" class="w-full" />
        </UFormField>
        <UFormField label="نام کاربری" name="username">
          <UInput v-model="state.username" dir="ltr" autocomplete="off" class="w-full" />
        </UFormField>
        <UFormField label="رمز عبور" name="password">
          <UInput v-model="state.password" type="password" dir="ltr" autocomplete="new-password" class="w-full" />
        </UFormField>
        <UButton type="submit" label="افزودن" :loading="loading" />
      </UForm>
    </UCard>
  </div>
</template>