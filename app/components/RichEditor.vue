<script setup lang="ts">
import type { EditorToolbarItem } from '@nuxt/ui'

const model = defineModel<string>({ required: true })
defineProps<{ placeholder?: string }>()

const toolbar: EditorToolbarItem[] = [
  { kind: 'mark', mark: 'bold', icon: 'i-lucide-bold' },
  { kind: 'mark', mark: 'italic', icon: 'i-lucide-italic' },
  { kind: 'heading', level: 2, icon: 'i-lucide-heading-2' },
  { kind: 'bulletList', icon: 'i-lucide-list' },
  { kind: 'orderedList', icon: 'i-lucide-list-ordered' },
  { kind: 'blockquote', icon: 'i-lucide-quote' },
  { kind: 'undo', icon: 'i-lucide-undo-2' },
  { kind: 'redo', icon: 'i-lucide-redo-2' }
]
</script>

<template>
  <UEditor
    v-slot="{ editor }"
    v-model="model"
    content-type="html"
    :placeholder="placeholder"
    class="w-full rounded-md border border-accented focus-within:ring-2 focus-within:ring-primary"
    :ui="{ base: 'min-h-72 p-4 sm:px-4 cursor-text' }"
  >
    <UEditorToolbar :editor="editor" :items="toolbar" class="border-b border-default p-2" />
  </UEditor>
</template>