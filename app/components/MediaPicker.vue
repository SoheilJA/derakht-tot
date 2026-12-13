<script setup lang="ts">
const model = defineModel<number | null>({ default: null })
const toast = useToast()
const open = ref(false)
const loading = ref(false)
const alt = ref('')
const fileInput = ref<HTMLInputElement>()
const { data: images, refresh } = useFetch('/api/admin/media', { server: false })

watch(open, (value) => {
  if (value) refresh()
})

function select(id: number) {
  model.value = id
  open.value = false
}

async function upload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  loading.value = true
  try {
    const image = await uploadImage(file, alt.value)
    alt.value = ''
    if (image) select(image.id)
  } catch {
    toast.add({ title: 'آپلود ناموفق بود', color: 'error' })
  } finally {
    loading.value = false
    input.value = ''
  }
}
</script>

<template>
  <div class="flex items-center gap-3">
    <img v-if="model" :src="`/media/${model}`" alt="" class="size-16 rounded object-cover">
    <UModal v-model:open="open" title="تصویر">
      <UButton label="انتخاب یا آپلود تصویر" icon="i-lucide-image" color="neutral" variant="outline" />
      <template #body>
        <div class="space-y-4">
          <UInput v-model="alt" placeholder="توضیح تصویر جدید (برای سئو)" class="w-full" />
          <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="upload">
          <UButton label="آپلود تصویر جدید" icon="i-lucide-upload" :loading="loading" block @click="fileInput?.click()" />
          <div class="grid grid-cols-3 gap-2">
            <button v-for="image in images" :key="image.id" type="button" class="cursor-pointer" @click="select(image.id)">
              <img :src="`/media/${image.id}`" :alt="image.alt" class="aspect-square w-full rounded object-cover">
            </button>
          </div>
        </div>
      </template>
    </UModal>
    <UButton v-if="model" label="برداشتن" color="error" variant="ghost" @click="model = null" />
  </div>
</template>