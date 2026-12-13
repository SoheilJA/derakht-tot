<script setup lang="ts">
const model = defineModel<number | null>({ default: null });
const open = ref(false);
const { data: images, refresh } = useFetch("/api/admin/media", {
  server: false,
});

watch(open, (value) => {
  if (value) refresh();
});

function select(id: number) {
  model.value = id;
  open.value = false;
}
</script>

<template>
  <div class="flex items-center gap-3">
    <img
      v-if="model"
      :src="`/media/${model}`"
      alt=""
      class="size-16 rounded object-cover"
    />
    <UModal v-model:open="open" title="انتخاب تصویر">
      <UButton
        label="انتخاب تصویر"
        icon="i-lucide-image"
        color="neutral"
        variant="outline"
      />
      <template #body>
        <p v-if="!images?.length" class="text-muted">
          اول در صفحه‌ی تصاویر آپلود کنید.
        </p>
        <div class="grid grid-cols-3 gap-2">
          <button
            v-for="image in images"
            :key="image.id"
            type="button"
            @click="select(image.id)"
          >
            <img
              :src="`/media/${image.id}`"
              :alt="image.alt"
              class="aspect-square w-full rounded object-cover"
            />
          </button>
        </div>
      </template>
    </UModal>
    <UButton
      v-if="model"
      label="حذف تصویر"
      color="error"
      variant="ghost"
      @click="model = null"
    />
  </div>
</template>
