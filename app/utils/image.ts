const MAX_BYTES = 900_000

export async function toWebp(file: File) {
  const load = import.meta.client ? () => import('@jsquash/webp') : null
  if (!load) throw new Error('client only')

  const { encode } = await load()
  const bitmap = await createImageBitmap(file)
  let scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  let quality = 80

  for (;;) {
    const width = Math.round(bitmap.width * scale)
    const height = Math.round(bitmap.height * scale)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')!
    context.drawImage(bitmap, 0, 0, width, height)

    const buffer = await encode(context.getImageData(0, 0, width, height), { quality, method: 6 })
    if (buffer.byteLength <= MAX_BYTES) {
      bitmap.close()
      return { blob: new Blob([buffer], { type: 'image/webp' }), width, height }
    }
    if (quality > 60) quality -= 10
    else scale *= 0.8
  }
}