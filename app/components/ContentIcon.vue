<script setup lang="ts">
defineProps<{ name: string | null }>()

const paths: Record<string, string> = {
  water: 'M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z',
  silk: 'M7 4h10M7 20h10M8 4c0 5 8 5 8 10s-8 5-8 10M16 4c0 5-8 5-8 10s8 5 8 10',
  mulberry: 'M9 6.6a2.4 2.4 0 100 4.8 2.4 2.4 0 000-4.8zM15 6.6a2.4 2.4 0 100 4.8 2.4 2.4 0 000-4.8zM12 11.6a2.4 2.4 0 100 4.8 2.4 2.4 0 000-4.8zM12 21v-4',
  mountain: 'M3 20L9 8l4 7 3-4 5 9H3z',
  dried: 'M9 6a3 3 0 100 6 3 3 0 000-6zM15 6a3 3 0 100 6 3 3 0 000-6zM12 12a3 3 0 100 6 3 3 0 000-6z',
  craft: 'M4 8h16M4 16h16M8 8v8M12 8v8M16 8v8M4 8l2-3h12l2 3M4 16l2 3h12l2-3',
  ritual: 'M12 3c2 3 5 5 5 9a5 5 0 01-10 0c0-4 3-6 5-9zM12 21v-3'
}
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
    <path :d="paths[name ?? ''] ?? paths.mulberry" />
  </svg>
</template>