<script setup lang="ts">
import type { createFamilyScene, TreePerson } from "~/lib/familyScene";

definePageMeta({ layout: false });

const route = useRoute();
const [{ data: site }, { data }] = await Promise.all([
  useSite(),
  useFetch("/api/family"),
]);

const title = computed(() => site.value?.treeTitle || "شجره‌نامه");
useSeoMeta({
  title: () => `${title.value} | ${site.value?.siteName ?? ""}`,
  description: () => site.value?.treeText,
  themeColor: "#14081F",
});
const { origin } = useRequestURL();
useHead({ link: [{ rel: "canonical", href: `${origin}/family-tree` }] });

const number = (n: number) => n.toLocaleString("fa-IR", { useGrouping: false });

const people = computed(() => {
  // اگر یک نفر دو بار به‌عنوان بزرگ ثبت شده باشد، تکرار نشود
  const unique = [
    ...new Map((data.value ?? []).map((p) => [p.id, p])).values(),
  ];
  return unique.map((p) => ({
    ...p,
    name: `${p.firstName} ${p.lastName}`,
    parentId: p.fatherId ?? p.motherId,
    years: p.birthYear
      ? `${number(p.birthYear)}${p.deathYear ? ` – ${number(p.deathYear)}` : ""}`
      : p.deathYear
        ? `وفات ${number(p.deathYear)}`
        : "",
  }));
});
const byId = computed(() => new Map(people.value.map((p) => [p.id, p])));

// همسرانی که تبار خودشان ثبت نشده، شاخه جدا نمی‌سازند
const treePeople = computed<TreePerson[]>(() => {
  const parents = new Set(people.value.map((p) => p.parentId));
  const otherParents = new Set(
    people.value.map((p) => (p.fatherId ? p.motherId : null)),
  );
  return people.value
    .filter((p) => p.parentId || parents.has(p.id) || !otherParents.has(p.id))
    .map((p) => ({
      id: p.id,
      name: p.name,
      gender: p.gender,
      years: p.years,
      dead: p.deathYear !== null,
      photo: p.photoId ? `/media/${p.photoId}` : null,
      parentId: p.parentId,
    }));
});

function generation(id: number) {
  let n = 1;
  let current = byId.value.get(id);
  while (current?.parentId && n < 60) {
    current = byId.value.get(current.parentId);
    n++;
  }
  return n;
}

const stage = useTemplateRef<HTMLElement>("stage");
const scene = shallowRef<ReturnType<typeof createFamilyScene>>();
const failed = ref(false);
const selectedId = ref<number | null>(null);
const family = ref(0);
const rotate = ref(true);
const labels = ref(true);
const rings = ref(false);

const selected = computed(() =>
  selectedId.value ? byId.value.get(selectedId.value) : undefined,
);
const children = computed(() =>
  people.value.filter(
    (p) => p.fatherId === selectedId.value || p.motherId === selectedId.value,
  ),
);

function choose(id: number) {
  selectedId.value = id;
  query.value = "";
  scene.value?.select(id);
}

function close() {
  selectedId.value = null;
  scene.value?.clear();
}

const query = ref("");
const normalize = (s: string) =>
  s
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\s‌]+/g, "");
const results = computed(() => {
  const q = normalize(query.value);
  return q
    ? people.value.filter((p) => normalize(p.name).includes(q)).slice(0, 8)
    : [];
});

function showFamily(id: number) {
  family.value = id;
  scene.value?.showFamily(id);
}

function toggleRotate() {
  rotate.value = !rotate.value;
  scene.value?.setRotate(rotate.value);
}
function toggleLabels() {
  labels.value = !labels.value;
  scene.value?.setLabels(labels.value);
}
function toggleRings() {
  rings.value = !rings.value;
  scene.value?.setRings(rings.value);
}
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
}

const onKey = (e: KeyboardEvent) => {
  if (e.key === "Escape") close();
};

let alive = true;

onMounted(async () => {
  window.addEventListener("keydown", onKey);
  if (!treePeople.value.length) return;
  try {
    const [{ createFamilyScene }] = await Promise.all([
      import("~/lib/familyScene"),
      document.fonts.load("900 60px Vazirmatn", "آ"),
    ]);
    if (!alive || !stage.value) return;
    scene.value = createFamilyScene(
      stage.value,
      treePeople.value,
      (id) => (selectedId.value = id),
    );
    rotate.value = !window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    const id = Number(route.query.person);
    if (byId.value.has(id)) choose(id);
  } catch (error) {
    console.error(error);
    failed.value = true;
  }
});

onBeforeUnmount(() => {
  alive = false;
  window.removeEventListener("keydown", onKey);
  scene.value?.dispose();
});
</script>

<template>
  <main
    class="relative h-dvh overflow-hidden bg-[#14081F] text-cream-50 font-body"
  >
    <h1 class="sr-only">
      {{ title }}
    </h1>

    <div id="tree-stage" ref="stage" class="absolute inset-0 isolate" />

    <!-- فهرست متنی: برای موتورهای جستجو، صفحه‌خوان‌ها و دستگاه‌های بدون WebGL -->
    <div
      :class="
        failed ? 'absolute inset-0 overflow-y-auto px-6 pt-24 pb-10' : 'sr-only'
      "
    >
      <p v-if="failed" class="mb-4">
        نمایش سه‌بعدی روی این دستگاه ممکن نیست. فهرست افراد:
      </p>
      <ul class="space-y-2">
        <li v-for="p in people" :key="p.id">
          <NuxtLink v-if="p.elderSlug" :to="`/elders/${p.elderSlug}`">{{
            p.name
          }}</NuxtLink>
          <span v-else>{{ p.name }}</span>
          <span v-if="p.years"> ({{ p.years }})</span>
          <span v-if="p.parentId && byId.get(p.parentId)"
            >، فرزند {{ byId.get(p.parentId)!.name }}</span
          >
        </li>
      </ul>
    </div>

    <header
      class="absolute top-0 inset-x-0 z-20 flex flex-wrap items-start gap-3 p-4 pointer-events-none"
    >
      <NuxtLink to="/" class="tree-tool w-auto gap-2 px-4 pointer-events-auto">
        <UIcon name="i-lucide-arrow-right" class="size-4" />
        بازگشت به روستا
      </NuxtLink>

      <div
        v-if="scene"
        class="relative pointer-events-auto ms-auto w-full sm:w-72"
      >
        <input
          v-model="query"
          type="search"
          aria-label="جستجوی نام"
          placeholder="جستجوی نام..."
          class="w-full rounded-full border border-mulberry-500/60 bg-mulberry-900/80 px-4 py-2 text-sm outline-none focus:border-gold-500"
          @keydown.enter="results[0] && choose(results[0].id)"
        />
        <ul
          v-if="query"
          class="absolute inset-x-0 mt-2 max-h-72 overflow-y-auto rounded-2xl bg-mulberry-900/95 p-2 text-sm"
        >
          <li v-for="p in results" :key="p.id">
            <button
              type="button"
              class="w-full text-right rounded-xl px-3 py-2 cursor-pointer hover:bg-mulberry-500/40"
              @click="choose(p.id)"
            >
              {{ p.name }} <span class="text-cream-100/60">{{ p.years }}</span>
            </button>
          </li>
          <li v-if="!results.length" class="px-3 py-2 text-cream-100/60">
            کسی پیدا نشد
          </li>
        </ul>
      </div>

      <div
        v-if="scene && scene.roots.length > 1"
        class="flex w-full gap-2 overflow-x-auto pointer-events-auto"
      >
        <button
          type="button"
          class="tree-tool w-auto px-4 shrink-0"
          :class="{ on: family === 0 }"
          @click="showFamily(0)"
        >
          همه خاندان‌ها
        </button>
        <button
          v-for="id in scene.roots"
          :key="id"
          type="button"
          class="tree-tool w-auto px-4 shrink-0"
          :class="{ on: family === id }"
          @click="showFamily(id)"
        >
          {{ byId.get(id)?.name }}
        </button>
      </div>
    </header>

    <p v-if="!people.length" class="absolute inset-0 grid place-items-center">
      هنوز فردی در شجره‌نامه ثبت نشده است.
    </p>

    <template v-if="scene">
      <ul
        class="absolute start-4 bottom-24 z-10 hidden md:block"
        aria-label="راهنمای نسل‌ها"
      >
        <li v-for="n in scene.generations" :key="n">
          <button
            type="button"
            class="legend-item"
            @pointerenter="scene.focusGeneration(n - 1)"
            @pointerleave="scene.focusGeneration(null)"
            @focus="scene.focusGeneration(n - 1)"
            @blur="scene.focusGeneration(null)"
          >
            <span
              class="size-3 rounded-full"
              :style="{
                background: scene.colors[(n - 1) % scene.colors.length],
              }"
            />
            نسل {{ number(n) }}
          </button>
        </li>
      </ul>

      <p
        class="absolute inset-x-0 bottom-20 px-4 text-center text-xs text-cream-100/60 pointer-events-none"
      >
        بکشید تا بچرخد · با دو انگشت یا چرخ موس بزرگ‌نمایی کنید · روی هر فرد
        بزنید
      </p>

      <div
        class="absolute inset-x-0 bottom-4 z-10 flex justify-center gap-2 overflow-x-auto px-4"
      >
        <button
          type="button"
          class="tree-tool shrink-0"
          aria-label="نمای اول"
          title="نمای اول"
          @click="
            close();
            scene.reset();
          "
        >
          <UIcon name="i-lucide-rotate-ccw" class="size-4" />
        </button>
        <button
          type="button"
          class="tree-tool shrink-0"
          :class="{ on: rotate }"
          :aria-pressed="rotate"
          aria-label="چرخش خودکار"
          title="چرخش خودکار"
          @click="toggleRotate"
        >
          <UIcon name="i-lucide-refresh-cw" class="size-4" />
        </button>
        <button
          type="button"
          class="tree-tool shrink-0"
          :class="{ on: labels }"
          :aria-pressed="labels"
          aria-label="نام‌ها"
          title="نام‌ها"
          @click="toggleLabels"
        >
          <UIcon name="i-lucide-tag" class="size-4" />
        </button>
        <button
          type="button"
          class="tree-tool shrink-0"
          :class="{ on: rings }"
          :aria-pressed="rings"
          aria-label="حلقه‌های نسل"
          title="حلقه‌های نسل"
          @click="toggleRings"
        >
          <UIcon name="i-lucide-circle-dot" class="size-4" />
        </button>
        <button
          type="button"
          class="tree-tool shrink-0"
          aria-label="تغییر چیدمان"
          title="تغییر چیدمان"
          @click="scene.toggleLayout()"
        >
          <UIcon name="i-lucide-shuffle" class="size-4" />
        </button>
        <button
          type="button"
          class="tree-tool shrink-0"
          aria-label="تمام‌صفحه"
          title="تمام‌صفحه"
          @click="fullscreen"
        >
          <UIcon name="i-lucide-maximize" class="size-4" />
        </button>
      </div>
    </template>

    <aside
      v-if="selected"
      class="absolute z-30 inset-x-0 bottom-0 max-h-[65dvh] md:inset-x-auto md:end-0 md:top-0 md:max-h-none md:w-80 overflow-y-auto bg-mulberry-900/95 p-5 rounded-t-3xl md:rounded-none"
    >
      <button
        type="button"
        class="tree-tool mb-4"
        aria-label="بستن"
        @click="close"
      >
        <UIcon name="i-lucide-x" class="size-4" />
      </button>
      <img
        v-if="selected.photoId"
        :src="`/media/${selected.photoId}`"
        :alt="selected.name"
        class="size-28 rounded-full object-cover mx-auto mb-3"
      />
      <h2 class="font-display text-3xl text-center">
        {{ selected.name }}
      </h2>
      <p class="text-center text-sm text-cream-100/70 mb-4">
        {{ selected.years }} · نسل {{ number(generation(selected.id)) }}
      </p>
      <dl class="space-y-1 text-sm mb-4">
        <div
          v-if="selected.fatherId && byId.get(selected.fatherId)"
          class="flex gap-2"
        >
          <dt class="text-gold-500">پدر:</dt>
          <dd>
            <button
              type="button"
              class="cursor-pointer hover:underline"
              @click="choose(selected.fatherId)"
            >
              {{ byId.get(selected.fatherId)!.name }}
            </button>
          </dd>
        </div>
        <div
          v-if="selected.motherId && byId.get(selected.motherId)"
          class="flex gap-2"
        >
          <dt class="text-gold-500">مادر:</dt>
          <dd>
            <button
              type="button"
              class="cursor-pointer hover:underline"
              @click="choose(selected.motherId)"
            >
              {{ byId.get(selected.motherId)!.name }}
            </button>
          </dd>
        </div>
        <div v-if="selected.spouseName" class="flex gap-2">
          <dt class="text-gold-500">همسر:</dt>
          <dd>{{ selected.spouseName }}</dd>
        </div>
      </dl>
      <p v-if="selected.shortBio" class="text-sm leading-7 mb-4">
        {{ selected.shortBio }}
      </p>
      <template v-if="children.length">
        <h3 class="text-sm text-gold-500 mb-2">
          فرزندان ({{ number(children.length) }})
        </h3>
        <div class="flex flex-wrap gap-2 mb-4">
          <button
            v-for="child in children"
            :key="child.id"
            type="button"
            class="tree-tool w-auto px-3"
            @click="choose(child.id)"
          >
            {{ child.firstName }}
          </button>
        </div>
      </template>
      <NuxtLink
        v-if="selected.elderSlug"
        :to="`/elders/${selected.elderSlug}`"
        class="btn-primary w-full justify-center"
      >
        صفحه این بزرگ
      </NuxtLink>
    </aside>
  </main>
</template>
