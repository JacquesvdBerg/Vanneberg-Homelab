<script setup lang="ts">
import { Hexagon, ArrowRight, Shield } from '@lucide/vue'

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
  <Card variant="glass" class="w-full overflow-hidden" padding>
    <div class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />

    <div class="mb-8 text-center">
      <div class="relative mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl hub-btn-primary text-white shadow-lg">
        <Hexagon :size="26" />
        <div class="absolute inset-0 rounded-2xl animate-pulse-glow bg-accent/30 blur-xl -z-10" />
      </div>
      <h1 class="text-2xl font-bold hub-gradient-text">Vanneberg Hub</h1>
      <p class="mt-2 text-sm text-text-secondary">Your private productivity & homelab OS</p>
    </div>

    <form class="space-y-5" @submit.prevent="handleSubmit">
      <div>
        <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-muted">Email</label>
        <Input v-model="email" type="email" placeholder="jacques@example.com" />
      </div>
      <div>
        <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-muted">Password</label>
        <Input v-model="password" type="password" placeholder="••••••••" />
      </div>

      <div
        v-if="error"
        class="rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger"
      >
        {{ error }}
      </div>

      <Button type="submit" class="w-full" size="lg" :loading="loading" :icon="ArrowRight">
        Enter Hub
      </Button>
    </form>

    <div class="mt-6 flex items-center justify-center gap-2 text-[11px] text-text-muted">
      <Shield :size="12" />
      <span>Private · Self-hosted · Encrypted</span>
    </div>
  </Card>
</template>
