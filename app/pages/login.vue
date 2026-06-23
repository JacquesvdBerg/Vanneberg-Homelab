<script setup lang="ts">
import { Hexagon } from '@lucide/vue'

definePageMeta({
  layout: 'auth',
})

const { signIn } = useAuth()
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function handleSubmit() {
  error.value = ''
  loading.value = true
  try {
    await signIn(email.value, password.value)
    await navigateTo('/')
  }
  catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Sign in failed'
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <Card class="w-full max-w-md" padding>
    <div class="mb-6 flex items-center gap-3">
      <div class="flex size-10 items-center justify-center rounded-xl bg-accent text-white">
        <Hexagon :size="22" />
      </div>
      <div>
        <h1 class="text-xl font-semibold text-text-primary">Vanneberg Hub</h1>
        <p class="text-sm text-text-muted">Sign in to your private OS</p>
      </div>
    </div>

    <form class="space-y-4" @submit.prevent="handleSubmit">
      <div>
        <label class="mb-1.5 block text-sm font-medium text-text-secondary">Email</label>
        <Input v-model="email" type="email" placeholder="jacques@example.com" />
      </div>
      <div>
        <label class="mb-1.5 block text-sm font-medium text-text-secondary">Password</label>
        <Input v-model="password" type="password" placeholder="••••••••" />
      </div>
      <p v-if="error" class="text-sm text-danger">{{ error }}</p>
      <Button type="submit" class="w-full" :loading="loading">
        Sign in
      </Button>
    </form>
  </Card>
</template>
