<script setup lang="ts">
import type { EditorToolbarItem } from '@nuxt/ui'
import { PersianCalendar, fromDate, toCalendar, toCalendarDate, type CalendarDate } from '@internationalized/date'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'اخبار' })

const toast = useToast()
const { data: items, refresh } = await useFetch('/api/admin/news')

const toolbar: EditorToolbarItem[] = [
  { kind: 'mark', mark: 'bold', icon: 'i-lucide-bold' },
  { kind: 'mark', mark: 'italic', icon: 'i-lucide-italic' },
  { kind: 'heading', level: 2, icon: 'i-lucide-heading-2' },
  { kind: 'heading', level: 3, icon: 'i-lucide-heading-3' },
  { kind: 'bulletList', icon: 'i-lucide-list' },
  { kind: 'orderedList', icon: 'i-lucide-list-ordered' },
  { kind: 'blockquote', icon: 'i-lucide-quote' },
  { kind: 'link', icon: 'i-lucide-link' },
  { kind: 'undo', icon: 'i-lucide-undo-2' },
  { kind: 'redo', icon: 'i-lucide-redo-2' }
]

const toJalali = (value: Date | string) =>
  toCalendarDate(toCalendar(fromDate(new Date(value), 'Asia/Tehran'), new PersianCalendar()))

const empty = () => ({
  title: '',
  slug: '',
  summary: '',
  contentHtml: '',
  category: '',
  author: '',
  coverId: null as number | null,
  isPublished: false
})
const state = reactive(empty())
const date = shallowRef<CalendarDate>(toJalali(new Date()))
const editingId = ref<number | null>(null)
const formOpen = ref(false)
const loading = ref(false)

function showError(error: unknown) {
  const message = (error as { data?: { message?: string } }).data?.message
  toast.add({ title: message ?? 'ورودی‌ها را بررسی کنید', color: 'error' })
}

function create() {
  Object.assign(state, empty())
  date.value = toJalali(new Date())
  editingId.value = null
  formOpen.value = true
}

async function edit(id: number) {
  const item = await $fetch(`/api/admin/news/${id}`)
  Object.assign(state, {
    title: item.title,
    slug: item.slug,
    summary: item.summary,
    contentHtml: item.contentHtml,
    category: item.category,
    author: item.author,
    coverId: item.coverId,
    isPublished: item.isPublished
  })
  date.value = toJalali(item.publishedAt ?? new Date())
  editingId.value = id
  formOpen.value = true
}

async function save() {
  loading.value = true
  try {
    await $fetch(editingId.value ? `/api/admin/news/${editingId.value}` : '/api/admin/news', {
      method: editingId.value ? 'PUT' : 'POST',
      body: { ...state, publishedAt: date.value?.toDate('Asia/Tehran') ?? null }
    })
    formOpen.value = false
    await refresh()
    toast.add({ title: 'ذخیره شد', color: 'success' })
  } catch (error) {
    showError(error)
  } finally {
    loading.value = false
  }
}

async function remove(id: number) {
  if (!confirm('خبر حذف شود؟')) return
  await $fetch(`/api/admin/news/${id}`, { method: 'DELETE' })
  await refresh()
}
</script>

<template>
  <UCard v-if="formOpen">
    <form class="space-y-4" @submit.prevent="save">
      <UFormField label="عنوان">
        <UInput v-model="state.title" class="w-full" />
      </UFormField>
      <UFormField label="نشانی (اختیاری، از عنوان ساخته می‌شود)">
        <UInput v-model="state.slug" class="w-full" />
      </UFormField>
      <UFormField label="خلاصه">
        <UTextarea v-model="state.summary" :rows="3" class="w-full" />
      </UFormField>
      <div class="grid gap-4 md:grid-cols-3">
        <UFormField label="دسته">
          <UInput v-model="state.category" class="w-full" />
        </UFormField>
        <UFormField label="نویسنده">
          <UInput v-model="state.author" class="w-full" />
        </UFormField>
        <UFormField label="تاریخ انتشار">
          <UInputDate v-model="date" class="w-full" />
        </UFormField>
      </div>
      <UFormField label="تصویر شاخص">
        <MediaPicker v-model="state.coverId" />
      </UFormField>
      <UFormField label="متن خبر">
        <UEditor
          v-slot="{ editor }"
          v-model="state.contentHtml"
          content-type="html"
          placeholder="متن خبر را اینجا بنویسید..."
          class="w-full rounded-md border border-accented focus-within:ring-2 focus-within:ring-primary"
          :ui="{ base: 'min-h-72 p-4 sm:px-4 cursor-text' }"
        >
          <UEditorToolbar :editor="editor" :items="toolbar" class="border-b border-default p-2" />
        </UEditor>
      </UFormField>
      <USwitch v-model="state.isPublished" label="منتشر شود" />
      <div class="flex gap-2">
        <UButton type="submit" label="ذخیره" :loading="loading" />
        <UButton label="انصراف" color="neutral" variant="ghost" @click="formOpen = false" />
      </div>
    </form>
  </UCard>

  <UCard v-else>
    <UButton label="خبر جدید" icon="i-lucide-plus" @click="create" />
    <ul class="mt-4 divide-y divide-default">
      <li v-for="item in items" :key="item.id" class="flex items-center gap-2 py-3">
        <div>
          <p>{{ item.title }}</p>
          <p class="text-sm text-muted">
            {{ item.publishedAt ? new Date(item.publishedAt).toLocaleDateString('fa-IR') : '' }}
          </p>
        </div>
        <UBadge
          class="ms-auto"
          :label="item.isPublished ? 'منتشر شده' : 'پیش‌نویس'"
          :color="item.isPublished ? 'success' : 'neutral'"
          variant="soft"
        />
        <UButton icon="i-lucide-pencil" color="neutral" variant="ghost" aria-label="ویرایش" @click="edit(item.id)" />
        <UButton icon="i-lucide-trash-2" color="error" variant="ghost" aria-label="حذف" @click="remove(item.id)" />
      </li>
    </ul>
  </UCard>
</template>