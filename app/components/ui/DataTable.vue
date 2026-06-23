<script setup lang="ts">
interface Column<T> {
  key: keyof T | string
  label: string
  class?: string
}

interface Props<T extends Record<string, unknown>> {
  columns: Column<T>[]
  rows: T[]
  loading?: boolean
  emptyTitle?: string
  emptyDescription?: string
}

defineProps<Props<Record<string, unknown>>>()

function getCellValue(row: Record<string, unknown>, key: string) {
  return row[key]
}
</script>

<template>
  <div class="overflow-hidden rounded-xl border border-border bg-surface-1">
    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-border bg-surface-2/50">
            <th
              v-for="column in columns"
              :key="String(column.key)"
              :class="cn(
                'px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-text-muted',
                column.class,
              )"
            >
              {{ column.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="columns.length" class="px-4 py-12 text-center text-text-muted">
              Loading...
            </td>
          </tr>
          <tr v-else-if="!rows.length">
            <td :colspan="columns.length">
              <EmptyState
                :title="emptyTitle || 'No data'"
                :description="emptyDescription"
              />
            </td>
          </tr>
          <tr
            v-for="(row, index) in rows"
            v-else
            :key="index"
            class="border-b border-border-subtle last:border-0 hover:bg-surface-2/30 transition-colors"
          >
            <td
              v-for="column in columns"
              :key="String(column.key)"
              :class="cn('px-4 py-3 text-text-secondary', column.class)"
            >
              <slot :name="`cell-${String(column.key)}`" :row="row" :value="getCellValue(row, String(column.key))">
                {{ getCellValue(row, String(column.key)) }}
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
