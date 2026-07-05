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

const props = defineProps<Props<Record<string, unknown>>>()

function getCellValue(row: Record<string, unknown>, key: string) {
  return row[key]
}
</script>

<template>
  <div class="overflow-hidden rounded-2xl border border-white/[0.06] hub-glass shadow-md">
    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-white/[0.06] bg-white/[0.02]">
            <th
              v-for="column in columns"
              :key="String(column.key)"
              :class="cn(
                'px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-widest text-text-muted',
                column.class,
              )"
            >
              {{ column.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="columns.length" class="px-5 py-8">
              <div class="space-y-3">
                <Skeleton v-for="i in 4" :key="i" height="2.5rem" />
              </div>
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
            class="border-b border-white/[0.03] last:border-0 transition-colors hover:bg-white/[0.03]"
          >
            <td
              v-for="column in columns"
              :key="String(column.key)"
              :class="cn('px-5 py-3.5 text-text-secondary', column.class)"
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
