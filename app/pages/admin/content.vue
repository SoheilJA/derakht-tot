<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'محتوا' })

const toast = useToast()
const type = ref<ContentType>('stat')
const tabs = Object.entries(contentSections).map(([value, s]) => ({ value, label: s.label }))
const has = (field: string) => contentSections[type.value].fields.includes(field)

const { data: items, refresh } = await useFetch('/api/admin/content', { query: { type } })

const empty = () => ({
  title: '',
  body: '',
  icon: undefined as string | undefined,
  value: undefined as number | undefined,
  suffix: '',
  year: undefined as number | undefined,
  mediaId: null as number | null,
  sortOrder: 0
})
const state = reactive(empty())
const editingId = ref<number | null>(null)

function reset() {
  Object.assign(state, empty())
  editingId.value = null
}
watch(type, reset)

function edit(item: NonNullable<typeof items.value>[number]) {
  editingId.value = item.id
  Object.assign(state, {
    title: item.title,
    body: item.body ?? '',
    icon: item.icon ?? undefined,
    value: item.value ?? undefined,
    suffix: item.suffix ?? '',
    year: item.year ?? undefined,
    mediaId: item.mediaId,
    sortOrder: item.sortOrder
  })
}

async function save() {
  try {
    const url = editingId.value ? `/api/admin/content/${editingId.value}` : '/api/admin/content'
    await $fetch(url, {
      method: editingId.value ? 'PUT' : 'POST',
      body: { ...state, type: type.value }
    })
    reset()
    await refresh()
    toast.add({ title: 'ذخیره شد', color: 'success' })
  } catch {
    toast.add({ title: 'ذخیره نشد', color: 'error' })
  }
}

async function remove(id: number) {
  if (!confirm('این مورد حذف شود؟')) return
  await $fetch(`/api/admin/content/${id}`, { method: 'DELETE' })
  if (editingId.value === id) reset()
  await refresh()
}
</script>

<template>
  <div class="space-y-6">
    <UTabs v-model="type" :items="tabs" :content="false" />

    <div class="grid gap-6 lg:grid-cols-2">
      <UCard>
        <p v-if="!items?.length" class="text-muted">
          هنوز موردی ثبت نشده.
        </p>
        <ul class="divide-y divide-default">
          <li v-for="item in items" :key="item.id" class="flex items-center gap-2 py-3">
            <img v-if="item.mediaId" :src="`/media/${item.mediaId}`" alt="" class="size-10 rounded object-cover">
            <span>{{ item.title }}</span>
            <UButton class="ms-auto" icon="i-lucide-pencil" color="neutral" variant="ghost" aria-label="ویرایش" @click="edit(item)" />
            <UButton icon="i-lucide-trash-2" color="error" variant="ghost" aria-label="حذف" @click="remove(item.id)" />
          </li>
        </ul>
      </UCard>

      <UCard>
        <form class="space-y-4" @submit.prevent="save">
          <UFormField label="عنوان" required>
            <UInput v-model="state.title" required class="w-full" />
          </UFormField>
          <UFormField v-if="has('year')" label="سال (شمسی)">
            <UInput v-model.number="state.year" type="number" class="w-full" />
          </UFormField>
          <UFormField v-if="has('value')" label="عدد">
            <UInput v-model.number="state.value" type="number" class="w-full" />
          </UFormField>
          <UFormField v-if="has('suffix')" label="واحد (نفر، متر، ...)">
            <UInput v-model="state.suffix" class="w-full" />
          </UFormField>
          <UFormField v-if="has('body')" label="متن">
            <UTextarea v-model="state.body" :rows="4" class="w-full" />
          </UFormField>
          <UFormField v-if="has('icon')" label="آیکون">
            <USelect v-model="state.icon" :items="contentIcons" class="w-full" />
          </UFormField>
          <UFormField v-if="has('mediaId')" label="تصویر">
            <MediaPicker v-model="state.mediaId" />
          </UFormField>
          <UFormField label="ترتیب نمایش">
            <UInput v-model.number="state.sortOrder" type="number" class="w-full" />
          </UFormField>
          <div class="flex gap-2">
            <UButton type="submit" :label="editingId ? 'ذخیره تغییرات' : 'افزودن'" />
            <UButton v-if="editingId" label="انصراف" color="neutral" variant="ghost" @click="reset" />
          </div>
        </form>
      </UCard>
    </div>
  </div>
</template>