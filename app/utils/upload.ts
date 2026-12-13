export async function uploadImage(file: File, alt = '') {
  const { blob, width, height } = await toWebp(file)
  const form = new FormData()
  form.append('file', blob, 'image.webp')
  form.append('width', String(width))
  form.append('height', String(height))
  form.append('alt', alt)
  return await $fetch('/api/admin/media', { method: 'POST', body: form })
}