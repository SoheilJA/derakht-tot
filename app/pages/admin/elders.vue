<script setup lang="ts">
import { elderSchema } from '#shared/utils/elders'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'بزرگان' })

const toast = useToast()
const { data: items, refresh } = await useFetch('/api/admin/elders')
const { data: people } = await useFetch('/api/admin/people')

const personOptions = computed(() => [
  { label: 'وصل نشده', value: 0 },
  ...(people.value ?? []).map(p => ({
    label: `${p.firstName} ${p.lastName}${p.birthYear ? ` (${p.birthYear})` : ''}`,
    value: p.id
  }))
])

const empty = () => ({
  firstName: '',
  lastName: '',
  slug: '',
  title: '',
  birthYear: '',
  deathYear: '',
  birthplace: '',
  profession: '',
  category: '',
  photoId: null as number | null,
  bioHtml: '',
  achievements: [] as { title: string, description: string }[],
  quotes: [] as { text: string }[],
  gallery: [] as number[],
  relatives: [] as { personId: number, name: string, relation: string }[],
  personId: 0,
  sortOrder: 0
})
const state = reactive(empty())
const editingId = ref<number | null>(null)
const formOpen = ref(false)
const loading = ref(false)

function create() {
  Object.assign(state, empty())
  editingId.value = null
  formOpen.value = true
}

async function edit(id: number) {
  const item = await $fetch(`/api/admin/elders/${id}`)
  Object.assign(state, {
    firstName: item.firstName,
    lastName: item.lastName,
    slug: item.slug,
    title: item.title,
    birthYear: item.birthYear ? String(item.birthYear) : '',
    deathYear: item.deathYear ? String(item.deathYear) : '',
    birthplace: item.birthplace ?? '',
    profession: item.profession ?? '',
    category: item.category ?? '',
    photoId: item.photoId,
    bioHtml: item.bioHtml,
    achievements: item.achievements,
    quotes: item.quotes.map(text => ({ text })),
    gallery: item.gallery,
    relatives: item.relatives.map(r => ({ ...r, personId: r.personId ?? 0 })),
    personId: item.personId ?? 0,
    sortOrder: item.sortOrder
  })
  editingId.value = id
  formOpen.value = true
}

function fillFromPerson(id: number) {
  const p = people.value?.find(x => x.id === id)
  if (!p) return
  state.firstName ||= p.firstName
  state.lastName ||= p.lastName
  state.birthYear ||= p.birthYear ? String(p.birthYear) : ''
  state.deathYear ||= p.deathYear ? String(p.deathYear) : ''
  state.photoId ||= p.photoId
}

function fillRelative(index: number, id: number) {
  const p = people.value?.find(x => x.id === id)
  const relative = state.relatives[index]
  if (p && relative) relative.name = `${p.firstName} ${p.lastName}`
}

function addImage(id: number | null) {
  if (id && !state.gallery.includes(id)) state.gallery.push(id)
}

function showError(error: unknown) {
  const message = (error as { data?: { message?: string } }).data?.message
  toast.add({ title: message ?? 'خطایی رخ داد', color: 'error' })
}

async function save() {
  const parsed = elderSchema.safeParse({
    ...state,
    birthYear: toYear(state.birthYear),
    deathYear: toYear(state.deathYear),
    personId: state.personId || null,
    achievements: state.achievements.filter(a => a.title.trim()),
    quotes: state.quotes.map(q => q.text).filter(t => t.trim()),
    relatives: state.relatives
      .filter(r => r.name.trim())
      .map(r => ({ ...r, personId: r.personId || null }))
  })
  if (!parsed.success) {
    toast.add({ title: parsed.error.issues[0]?.message, color: 'error' })
    return
  }

  loading.value = true
  try {
    await $fetch(editingId.value ? `/api/admin/elders/${editingId.value}` : '/api/admin/elders', {
      method: editingId.value ? 'PUT' : 'POST',
      body: parsed.data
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
  if (!confirm('این مورد حذف شود؟')) return
  try {
    await $fetch(`/api/admin/elders/${id}`, { method: 'DELETE' })
    await refresh()
  } catch (error) {
    showError(error)
  }
}
</script>

<template>
  <UCard v-if="formOpen">
    <form class="space-y-6" @submit.prevent="save">
      <UFormField label="فرد در شجره‌نامه (اختیاری)">
        <USelectMenu
          v-model="state.personId"
          :items="personOptions"
          value-key="value"
          class="w-full"
          @update:model-value="fillFromPerson"
        />
      </UFormField>

      <div class="grid gap-4 md:grid-cols-3">
        <UFormField label="نام">
          <UInput v-model="state.firstName" class="w-full" />
        </UFormField>
        <UFormField label="نام خانوادگی">
          <UInput v-model="state.lastName" class="w-full" />
        </UFormField>
        <UFormField label="لقب یا جایگاه">
          <UInput v-model="state.title" class="w-full" />
        </UFormField>
        <UFormField label="سال تولد (شمسی)">
          <UInput v-model="state.birthYear" inputmode="numeric" class="w-full" />
        </UFormField>
        <UFormField label="سال وفات">
          <UInput v-model="state.deathYear" inputmode="numeric" class="w-full" />
        </UFormField>
        <UFormField label="محل تولد">
          <UInput v-model="state.birthplace" class="w-full" />
        </UFormField>
        <UFormField label="پیشه">
          <UInput v-model="state.profession" class="w-full" />
        </UFormField>
        <UFormField label="دسته">
          <UInput v-model="state.category" class="w-full" />
        </UFormField>
        <UFormField label="ترتیب نمایش">
          <UInput v-model.number="state.sortOrder" type="number" class="w-full" />
        </UFormField>
      </div>

      <UFormField label="نشانی (اختیاری)">
        <UInput v-model="state.slug" class="w-full" />
      </UFormField>
      <UFormField label="تصویر اصلی">
        <MediaPicker v-model="state.photoId" />
      </UFormField>
      <UFormField label="زندگی‌نامه">
        <RichEditor v-model="state.bioHtml" placeholder="زندگی‌نامه را بنویسید..." />
      </UFormField>

      <section class="space-y-2">
        <h3 class="font-bold">
          دستاوردها
        </h3>
        <div v-for="(a, i) in state.achievements" :key="i" class="flex flex-wrap gap-2">
          <UInput v-model="a.title" placeholder="عنوان" />
          <UInput v-model="a.description" placeholder="توضیح" class="flex-1" />
          <UButton icon="i-lucide-x" color="error" variant="ghost" aria-label="حذف" @click="state.achievements.splice(i, 1)" />
        </div>
        <UButton label="دستاورد جدید" icon="i-lucide-plus" variant="soft" @click="state.achievements.push({ title: '', description: '' })" />
      </section>

      <section class="space-y-2">
        <h3 class="font-bold">
          نقل‌قول‌ها
        </h3>
        <div v-for="(q, i) in state.quotes" :key="i" class="flex gap-2">
          <UInput v-model="q.text" class="flex-1" />
          <UButton icon="i-lucide-x" color="error" variant="ghost" aria-label="حذف" @click="state.quotes.splice(i, 1)" />
        </div>
        <UButton label="نقل‌قول جدید" icon="i-lucide-plus" variant="soft" @click="state.quotes.push({ text: '' })" />
      </section>

      <section class="space-y-2">
        <h3 class="font-bold">
          خویشاوندان
        </h3>
        <div v-for="(r, i) in state.relatives" :key="i" class="flex flex-wrap gap-2">
          <USelectMenu
            v-model="r.personId"
            :items="personOptions"
            value-key="value"
            class="w-48"
            @update:model-value="(id: number) => fillRelative(i, id)"
          />
          <UInput v-model="r.name" placeholder="نام" />
          <UInput v-model="r.relation" placeholder="نسبت (فرزند، همسر، ...)" />
          <UButton icon="i-lucide-x" color="error" variant="ghost" aria-label="حذف" @click="state.relatives.splice(i, 1)" />
        </div>
        <UButton label="خویشاوند جدید" icon="i-lucide-plus" variant="soft" @click="state.relatives.push({ personId: 0, name: '', relation: '' })" />
      </section>

      <section class="space-y-2">
        <h3 class="font-bold">
          گالری
        </h3>
        <div class="flex flex-wrap gap-2">
          <div v-for="(imageId, i) in state.gallery" :key="imageId" class="relative">
            <img :src="`/media/${imageId}`" alt="" class="size-24 rounded object-cover">
            <UButton icon="i-lucide-x" color="error" size="xs" class="absolute top-1 end-1" aria-label="حذف" @click="state.gallery.splice(i, 1)" />
          </div>
        </div>
        <MediaPicker :model-value="null" @update:model-value="addImage" />
      </section>

      <div class="flex gap-2">
        <UButton type="submit" label="ذخیره" :loading="loading" />
        <UButton label="انصراف" color="neutral" variant="ghost" @click="formOpen = false" />
      </div>
    </form>
  </UCard>

  <UCard v-else>
    <UButton label="بزرگ جدید" icon="i-lucide-plus" @click="create" />
    <ul class="mt-4 divide-y divide-default">
      <li v-for="item in items" :key="item.id" class="flex items-center gap-3 py-3">
        <img v-if="item.photoId" :src="`/media/${item.photoId}`" alt="" class="size-10 rounded object-cover">
        <div>
          <p>{{ item.firstName }} {{ item.lastName }}</p>
          <p class="text-sm text-muted">
            {{ item.title }}
          </p>
        </div>
        <UButton class="ms-auto" icon="i-lucide-pencil" color="neutral" variant="ghost" aria-label="ویرایش" @click="edit(item.id)" />
        <UButton icon="i-lucide-trash-2" color="error" variant="ghost" aria-label="حذف" @click="remove(item.id)" />
      </li>
    </ul>
  </UCard>
</template>