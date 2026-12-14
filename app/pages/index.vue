<script setup lang="ts">
const [{ data: site }, { data: home }] = await Promise.all([
  useSite(),
  useFetch("/api/home"),
]);
const { origin } = useRequestURL();

useSeoMeta({
  title: () => site.value?.seoTitle,
  description: () => site.value?.seoDescription,
  ogTitle: () => site.value?.seoTitle,
  ogDescription: () => site.value?.seoDescription,
  ogType: "website",
  ogImage: () =>
    site.value?.ogImage ? `${origin}/media/${site.value.ogImage}` : undefined,
});

useHead({
  script: [
    jsonLd({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          name: site.value?.siteName,
          url: origin,
          inLanguage: "fa-IR",
        },
        {
          "@type": "Place",
          name: site.value?.siteName,
          description: site.value?.seoDescription,
          address: site.value?.address,
        },
      ],
    }),
  ],
});

useReveal();
</script>

<template>
  <div v-if="site && home">
    <HomeHeroSection :site="site" />
    <BranchDivider />
    <HomeAboutSection :site="site" :facts="home.facts" :stats="home.stats" />
    <BranchDivider />
    <HomeGallerySection :site="site" :items="home.gallery" />
    <HomeTimelineSection :site="site" :items="home.timeline" />
    <BranchDivider />
    <HomeTraditionsSection :site="site" :items="home.traditions" />
    <HomeNewsSection :site="site" :items="home.news" />
    <HomeEldersSection :site="site" :items="home.elders" />
    <HomeTreeTeaser :site="site" />
    <HomeContactSection :site="site" />
  </div>
</template>
