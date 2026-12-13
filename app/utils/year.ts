export const toYear = (value: string) =>
  value.trim() ? Number(value.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))) : null