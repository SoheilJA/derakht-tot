<script setup lang="ts">
definePageMeta({ layout: "admin", middleware: "admin" });
useSeoMeta({ title: "تصاویر" });

const toast = useToast();
const { data: images, refresh } = await useFetch("/api/admin/media");
const alt = ref("");
const loading = ref(false);

async function upload(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  loading.value = true;
  try {
    const { blob, width, height } = await toWebp(file);
    const form = new FormData();
    form.append("file", blob, "image.webp");
    form.append("width", String(width));
    form.append("height", String(height));
    form.append("alt", alt.value);
    await $fetch("/api/admin/media", { method: "POST", body: form });
    alt.value = "";
    await refresh();
    toast.add({ title: "تصویر آپلود شد", color: "success" });
  } catch {
    toast.add({ title: "آپلود ناموفق بود", color: "error" });
  } finally {
    loading.value = false;
    input.value = "";
  }
}

async function remove(id: number) {
  if (!confirm("تصویر حذف شود؟")) return;
  await $fetch(`/api/admin/media/${id}`, { method: "DELETE" });
  await refresh();
}
</script>

<template>
  <div class="space-y-6">
    <UCard>
      <div class="space-y-4">
        <UFormField label="توضیح تصویر (برای سئو، قبل از انتخاب فایل)">
          <UInput v-model="alt" class="w-full" />
        </UFormField>
        <input
          type="file"
          accept="image/*"
          :disabled="loading"
          @change="upload"
        />
        <p v-if="loading" class="text-sm text-muted">در حال تبدیل و آپلود...</p>
      </div>
    </UCard>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <UCard v-for="image in images" :key="image.id">
        <img
          :src="`/media/${image.id}`"
          :alt="image.alt"
          class="aspect-square w-full object-cover rounded"
        />
        <div class="mt-2 flex items-center justify-between text-sm">
          <span
            >{{
              Math.round(image.size / 1024).toLocaleString("fa-IR")
            }}
            کیلوبایت</span
          >
          <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            aria-label="حذف"
            @click="remove(image.id)"
          />
        </div>
      </UCard>
    </div>
  </div>
</template>
