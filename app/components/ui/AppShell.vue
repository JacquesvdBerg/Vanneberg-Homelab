<script setup lang="ts">
interface Props {
  sidebarCollapsed?: boolean
}

withDefaults(defineProps<Props>(), {
  sidebarCollapsed: false,
})
</script>

<template>
  <div class="flex h-screen overflow-hidden bg-surface-0">
    <Sidebar />
    <div class="flex min-w-0 flex-1 flex-col">
      <Topbar />
      <main class="flex-1 overflow-y-auto p-6">
        <slot />
      </main>
    </div>
  </div>
</template>
