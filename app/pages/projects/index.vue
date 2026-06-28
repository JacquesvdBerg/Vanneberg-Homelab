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
      hero
      title="Projects"
      description="VisionLink, Stanchion, Credence, University and Personal"
    />

    <div class="hub-stagger grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Card
        v-for="project in projectStats"
        :key="project.id"
        padding
        variant="glass"
        interactive
      >
        <div class="flex items-start gap-4">
          <div
            class="mt-1 size-10 shrink-0 rounded-xl flex items-center justify-center"
            :style="{ backgroundColor: `${project.color || '#7c6cf0'}20`, boxShadow: `0 0 20px -4px ${project.color || '#7c6cf0'}40` }"
          >
            <div
              class="size-3 rounded-full"
              :style="{ backgroundColor: project.color || '#7c6cf0' }"
            />
          </div>
          <div class="min-w-0 flex-1">
            <h3 class="font-semibold text-text-primary">{{ project.name }}</h3>
            <p class="mt-1 text-sm leading-relaxed text-text-muted">{{ project.description }}</p>
            <div class="mt-4 flex gap-6 text-sm">
              <div>
                <span class="text-[11px] font-medium uppercase tracking-wider text-text-muted">Active</span>
                <p class="mt-0.5 text-lg font-bold text-text-primary">{{ project.active }}</p>
              </div>
              <div>
                <span class="text-[11px] font-medium uppercase tracking-wider text-text-muted">Done</span>
                <p class="mt-0.5 text-lg font-bold text-success">{{ project.done }}</p>
              </div>
              <div>
                <span class="text-[11px] font-medium uppercase tracking-wider text-text-muted">Total</span>
                <p class="mt-0.5 text-lg font-bold text-text-primary">{{ project.total }}</p>
              </div>
            </div>
            <NuxtLink
              :to="`/tasks?project=${project.slug}`"
              class="hub-link mt-4 inline-flex items-center gap-1"
            >
              View tasks →
            </NuxtLink>
          </div>
        </div>
      </Card>
    </div>
  </div>
</template>
