<script setup lang="ts">
import type { Project, Task } from '#shared/types/database'

definePageMeta({ middleware: 'auth' })

const { data: projects } = await useFetch<Project[]>('/api/projects')
const { data: tasks } = await useFetch<Task[]>('/api/tasks')

const projectStats = computed(() => {
  if (!projects.value || !tasks.value) return []
  return projects.value.map((project) => {
    const projectTasks = tasks.value!.filter(t => t.project === project.slug)
    return {
      ...project,
      total: projectTasks.length,
      active: projectTasks.filter(t => t.status !== 'done' && t.status !== 'cancelled').length,
      done: projectTasks.filter(t => t.status === 'done').length,
    }
  })
})
</script>

<template>
  <div>
    <PageHeader
      title="Projects"
      description="VisionLink, Stanchion, Credence, University and Personal"
    />

    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Card
        v-for="project in projectStats"
        :key="project.id"
        padding
        class="hover:border-accent/30 transition-colors"
      >
        <div class="flex items-start gap-3">
          <div
            class="size-3 rounded-full mt-1.5 shrink-0"
            :style="{ backgroundColor: project.color || '#6366f1' }"
          />
          <div class="min-w-0 flex-1">
            <h3 class="font-medium text-text-primary">{{ project.name }}</h3>
            <p class="mt-1 text-sm text-text-muted">{{ project.description }}</p>
            <div class="mt-4 flex gap-4 text-sm">
              <div>
                <span class="text-text-muted">Active</span>
                <p class="font-semibold text-text-primary">{{ project.active }}</p>
              </div>
              <div>
                <span class="text-text-muted">Done</span>
                <p class="font-semibold text-success">{{ project.done }}</p>
              </div>
              <div>
                <span class="text-text-muted">Total</span>
                <p class="font-semibold text-text-primary">{{ project.total }}</p>
              </div>
            </div>
            <NuxtLink
              :to="`/tasks?project=${project.slug}`"
              class="mt-4 inline-block text-sm text-accent hover:text-accent-hover"
            >
              View tasks →
            </NuxtLink>
          </div>
        </div>
      </Card>
    </div>
  </div>
</template>
