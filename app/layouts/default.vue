<template>
  <div class="bg-cream-50 text-bark-900 font-body antialiased overflow-x-clip">
    <a href="#main" class="skip-link">رفتن به محتوای اصلی</a>
    <SiteHeader />
    <main id="main">
      <slot />
    </main>
    <SiteFooter />
    <TrunkProgress />
    <FallingLeaves />
  </div>
</template>