<script setup lang="ts">
import { messageStatuses } from '#shared/utils/messages'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'پیام‌ها' })

const toast = useToast()
const { data: items, refresh } = await useFetch('/api/admin/messages')

async function setStatus(id: number, status: string) {
  try {
    await $fetch(`/api/admin/messages/${id}`, { method: 'PATCH', body: { status } })
    await refresh()
  } catch {
    toast.add({ title: 'ذخیره نشد', color: 'error' })
  }
}

async function remove(id: number) {
  if (!confirm('پیام حذف شود؟')) return
  await $fetch(`/api/admin/messages/${id}`, { method: 'DELETE' })
  await refresh()
}
</script>

<template>
  <div class="space-y-4">
    <p v-if="!items?.length" class="text-muted">
      هنوز پیامی نرسیده.
    </p>
    <UCard v-for="item in items" :key="item.id">
      <div class="flex flex-wrap items-center gap-3">
        <p class="font-bold">
          {{ item.name }}
        </p>
        <a :href="`tel:${item.phone}`" dir="ltr" class="text-sm text-primary">{{ item.phone }}</a>
        <span class="text-sm text-muted">{{ new Date(item.createdAt).toLocaleString('fa-IR') }}</span>
        <USelect
          :model-value="item.status"
          :items="messageStatuses"
          class="ms-auto w-44"
          @update:model-value="(value: string) => setStatus(item.id, value)"
        />
        <UButton icon="i-lucide-trash-2" color="error" variant="ghost" aria-label="حذف" @click="remove(item.id)" />
      </div>
      <p class="mt-3 whitespace-pre-line">
        {{ item.message }}
      </p>
    </UCard>
  </div>
</template>