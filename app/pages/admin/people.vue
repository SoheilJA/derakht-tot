<script setup lang="ts">
import { personSchema } from "#shared/utils/people";

definePageMeta({ layout: "admin", middleware: "admin" });
useSeoMeta({ title: "شجره‌نامه" });

const toast = useToast();
const { data: people, refresh } = await useFetch("/api/admin/people");

const empty = () => ({
  firstName: "",
  lastName: "",
  gender: "m" as "m" | "f",
  birthYear: "",
  deathYear: "",
  photoId: null as number | null,
  shortBio: "",
  spouseName: "",
  fatherId: 0,
  motherId: 0,
});
const state = reactive(empty());
const editingId = ref<number | null>(null);
const search = ref("");

type Person = NonNullable<typeof people.value>[number];
const fullName = (p: Person) => `${p.firstName} ${p.lastName}`;
const label = (p: Person) =>
  p.birthYear ? `${fullName(p)} (${p.birthYear})` : fullName(p);

const filtered = computed(
  () =>
    people.value?.filter((p) => fullName(p).includes(search.value.trim())) ??
    [],
);
const names = computed(
  () => new Map(people.value?.map((p) => [p.id, fullName(p)])),
);

function parentOptions(gender: "m" | "f") {
  const options =
    people.value
      ?.filter((p) => p.gender === gender && p.id !== editingId.value)
      .map((p) => ({ label: label(p), value: p.id })) ?? [];
  return [{ label: "نامشخص", value: 0 }, ...options];
}
const fathers = computed(() => parentOptions("m"));
const mothers = computed(() => parentOptions("f"));

function reset() {
  Object.assign(state, empty());
  editingId.value = null;
}

function edit(p: Person) {
  editingId.value = p.id;
  Object.assign(state, {
    firstName: p.firstName,
    lastName: p.lastName,
    gender: p.gender,
    birthYear: p.birthYear ? String(p.birthYear) : "",
    deathYear: p.deathYear ? String(p.deathYear) : "",
    photoId: p.photoId,
    shortBio: p.shortBio ?? "",
    spouseName: p.spouseName ?? "",
    fatherId: p.fatherId ?? 0,
    motherId: p.motherId ?? 0,
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showError(error: unknown) {
  const message = (error as { data?: { message?: string } }).data?.message;
  toast.add({ title: message ?? "خطایی رخ داد", color: "error" });
}

async function save() {
  const parsed = personSchema.safeParse({
    ...state,
    birthYear: toYear(state.birthYear),
    deathYear: toYear(state.deathYear),
    fatherId: state.fatherId || null,
    motherId: state.motherId || null,
  });
  if (!parsed.success) {
    toast.add({ title: parsed.error.issues[0]?.message, color: "error" });
    return;
  }

  try {
    await $fetch(
      editingId.value
        ? `/api/admin/people/${editingId.value}`
        : "/api/admin/people",
      {
        method: editingId.value ? "PUT" : "POST",
        body: parsed.data,
      },
    );
    reset();
    await refresh();
    toast.add({ title: "ذخیره شد", color: "success" });
  } catch (error) {
    showError(error);
  }
}

async function remove(p: Person) {
  if (
    !confirm(`«${fullName(p)}» حذف شود؟ ارتباط فرزندانش با او هم پاک می‌شود.`)
  )
    return;
  try {
    await $fetch(`/api/admin/people/${p.id}`, { method: "DELETE" });
    if (editingId.value === p.id) reset();
    await refresh();
  } catch (error) {
    showError(error);
  }
}
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-2 items-start">
    <UCard>
      <form class="grid gap-4 sm:grid-cols-2" @submit.prevent="save">
        <UFormField label="نام">
          <UInput v-model="state.firstName" class="w-full" />
        </UFormField>
        <UFormField label="نام خانوادگی">
          <UInput v-model="state.lastName" class="w-full" />
        </UFormField>
        <UFormField label="جنسیت">
          <USelect
            v-model="state.gender"
            :items="[
              { label: 'مرد', value: 'm' },
              { label: 'زن', value: 'f' },
            ]"
            class="w-full"
          />
        </UFormField>
        <UFormField label="نام همسر">
          <UInput v-model="state.spouseName" class="w-full" />
        </UFormField>
        <UFormField label="پدر">
          <USelectMenu
            v-model="state.fatherId"
            :items="fathers"
            value-key="value"
            class="w-full"
          />
        </UFormField>
        <UFormField label="مادر">
          <USelectMenu
            v-model="state.motherId"
            :items="mothers"
            value-key="value"
            class="w-full"
          />
        </UFormField>
        <UFormField label="سال تولد (شمسی)">
          <UInput
            v-model="state.birthYear"
            inputmode="numeric"
            class="w-full"
          />
        </UFormField>
        <UFormField label="سال وفات (خالی = در قید حیات)">
          <UInput
            v-model="state.deathYear"
            inputmode="numeric"
            class="w-full"
          />
        </UFormField>
        <UFormField label="توضیح کوتاه" class="sm:col-span-2">
          <UTextarea v-model="state.shortBio" :rows="3" class="w-full" />
        </UFormField>
        <UFormField label="تصویر" class="sm:col-span-2">
          <MediaPicker v-model="state.photoId" />
        </UFormField>
        <div class="flex gap-2 sm:col-span-2">
          <UButton
            type="submit"
            :label="editingId ? 'ذخیره تغییرات' : 'افزودن فرد'"
          />
          <UButton
            v-if="editingId"
            label="انصراف"
            color="neutral"
            variant="ghost"
            @click="reset"
          />
        </div>
      </form>
    </UCard>

    <UCard>
      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="جستجوی نام..."
        class="w-full"
      />
      <ul class="mt-4 divide-y divide-default">
        <li
          v-for="p in filtered"
          :key="p.id"
          class="flex items-center gap-2 py-3"
        >
          <div>
            <p>{{ label(p) }}</p>
            <p class="text-sm text-muted">
              پدر: {{ names.get(p.fatherId ?? 0) ?? "—" }} · مادر:
              {{ names.get(p.motherId ?? 0) ?? "—" }}
            </p>
          </div>
          <UButton
            class="ms-auto"
            icon="i-lucide-pencil"
            color="neutral"
            variant="ghost"
            aria-label="ویرایش"
            @click="edit(p)"
          />
          <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            aria-label="حذف"
            @click="remove(p)"
          />
        </li>
      </ul>
    </UCard>
  </div>
</template>
