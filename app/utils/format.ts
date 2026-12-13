export const faDate = (value: string | Date | null) =>
  value ? new Date(value).toLocaleDateString('fa-IR', { timeZone: 'Asia/Tehran', dateStyle: 'long' }) : ''

export const faYear = (value: number | null) =>
  value ? value.toLocaleString('fa-IR', { useGrouping: false }) : ''

export const jsonLd = (data: object) => ({
  type: 'application/ld+json',
  innerHTML: JSON.stringify(data).replace(/</g, '\\u003c')
})