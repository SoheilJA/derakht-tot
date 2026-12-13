<script setup lang="ts">
import { settingGroups } from '#shared/utils/settings'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'تنظیمات' })

const toast = useToast()
const { data } = await useFetch('/api/admin/settings')
const state = reactive<Record<string, string>>({})
watch(data, value => Object.assign(state, value), { immediate: true })
const loading = ref(false)

async function save() {
  loading.value = true
  try {
    await $fetch('/api/admin/settings', { method: 'PUT', body: state })
    toast.add({ title: 'ذخیره شد', color: 'success' })
  } catch {
    toast.add({ title: 'ذخیره نشد', color: 'error' })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form class="space-y-6" @submit.prevent="save">
    <UCard v-for="group in settingGroups" :key="group.title">
      <h2 class="font-bold mb-4">
        {{ group.title }}
      </h2>
      <div class="space-y-4">
        <UFormField v-for="f in group.fields" :key="f.key" :label="f.label">
          <MediaPicker
            v-if="f.type === 'image'"
            :model-value="Number(state[f.key]) || null"
            @update:model-value="(id: number | null) => state[f.key] = id ? String(id) : ''"
          />
          <UTextarea v-else-if="f.type === 'textarea'" v-model="state[f.key]" :rows="3" class="w-full" />
          <UInput v-else v-model="state[f.key]" class="w-full" />
        </UFormField>
      </div>
    </UCard>
    <UButton type="submit" label="ذخیره تنظیمات" :loading="loading" />
  </form>
</template>