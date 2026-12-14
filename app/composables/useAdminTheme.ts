export function useAdminTheme() {
  const dark = useCookie<boolean>('admin-dark', { default: () => false, maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  useHead({ htmlAttrs: { class: computed(() => dark.value ? 'dark' : '') } })
  return dark
}