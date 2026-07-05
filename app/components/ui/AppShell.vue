<script setup lang="ts">
interface Props {
  sidebarCollapsed?: boolean
}

withDefaults(defineProps<Props>(), {
  sidebarCollapsed: false,
})
</script>

<template>
  <div class="hub-ambient flex h-screen overflow-hidden bg-surface-0">
    <div class="hub-noise" />
    <Sidebar />
    <div class="relative z-10 flex min-w-0 flex-1 flex-col">
      <Topbar />
      <main class="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div class="mx-auto w-full max-w-7xl animate-fade-in">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>
