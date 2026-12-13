// فقط عناصر پایین‌تر از صفحه پنهان می‌شوند تا LCP آسیب نبیند
export function useReveal() {
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.remove('reveal-wait')
        observer?.unobserve(entry.target)
      }
    })
    for (const el of document.querySelectorAll('[data-reveal]')) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue
      el.classList.add('reveal', 'reveal-wait')
      observer.observe(el)
    }
  })

  onBeforeUnmount(() => observer?.disconnect())
}