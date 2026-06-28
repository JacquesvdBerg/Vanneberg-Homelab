<template>
  <div class="hub-ambient relative flex min-h-screen items-center justify-center overflow-hidden p-4">
    <div class="hub-noise" />

    <!-- Floating orbs -->
    <div class="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-accent/20 blur-[100px] animate-float" />
    <div class="pointer-events-none absolute -bottom-32 -right-32 size-96 rounded-full bg-info/15 blur-[100px] animate-float" style="animation-delay: -4s" />
    <div class="pointer-events-none absolute left-1/2 top-1/3 size-64 -translate-x-1/2 rounded-full bg-success/10 blur-[80px] animate-pulse-glow" />

    <div class="relative z-10 w-full max-w-md animate-slide-up">
      <slot />
    </div>
  </div>
</template>
