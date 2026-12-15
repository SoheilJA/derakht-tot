<script setup lang="ts">
// مقدارها از روی شماره ساخته می‌شوند تا سرور و مرورگر یکسان رندر کنند
const colors = ['#C26A97', '#8E2C63', '#8BC17A', '#3E8E41', '#D4A24C']
const leaves = Array.from({ length: 12 }, (_, i) => ({
  left: `${(i * 37 + 5) % 100}%`,
  size: `${14 + (i * 5) % 12}px`,
  color: colors[i % colors.length],
  duration: `${16 + (i * 7) % 14}s`,
  delay: `-${(i * 11) % 23}s`
}))
</script>

<template>
  <div class="leaves" aria-hidden="true">
    <span
      v-for="(leaf, i) in leaves"
      :key="i"
      class="leaf"
      :style="{ left: leaf.left, width: leaf.size, height: leaf.size, background: leaf.color, animationDuration: leaf.duration, animationDelay: leaf.delay }"
    />
  </div>
</template>

<style scoped>
.leaves {
  position: fixed;
  inset: 0;
  z-index: 5;
  overflow: hidden;
  pointer-events: none;
}
.leaf {
  position: absolute;
  top: -40px;
  border-radius: 0 100% 0 100%;
  opacity: 0.4;
  animation: fall linear infinite;
}
@keyframes fall {
  0% { transform: translate3d(0, 0, 0) rotate(0); }
  25% { transform: translate3d(40px, 27vh, 0) rotate(90deg); }
  50% { transform: translate3d(-20px, 54vh, 0) rotate(180deg); }
  75% { transform: translate3d(35px, 81vh, 0) rotate(270deg); }
  100% { transform: translate3d(0, 110vh, 0) rotate(360deg); }
}
@media (max-width: 767px) {
  .leaf:nth-child(n + 7) { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .leaves { display: none; }
}
</style>