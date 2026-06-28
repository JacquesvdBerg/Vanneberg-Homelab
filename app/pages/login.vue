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

function readFormValues(form: HTMLFormElement) {
  const data = new FormData(form)
  return {
    email: String(data.get('email') ?? email.value).trim(),
    password: String(data.get('password') ?? password.value),
  }
}

async function handleSubmit(event: Event) {
  error.value = ''
  loading.value = true

  const form = event.target as HTMLFormElement
  const { email: emailValue, password: passwordValue } = readFormValues(form)

  if (!emailValue) {
    error.value = 'Please enter your email address.'
    loading.value = false
    return
  }

  if (!passwordValue) {
    error.value = 'Please enter your password.'
    loading.value = false
    return
  }

  try {
    await signIn(emailValue, passwordValue)
    await navigateTo('/')
  }
  catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Sign in failed'
    if (message.toLowerCase().includes('invalid login credentials')) {
      error.value = 'Invalid email or password. Check your credentials and try again.'
    }
    else if (message.toLowerCase().includes('email not confirmed')) {
      error.value = 'Your email is not confirmed yet. Check your inbox or confirm the user in Supabase.'
    }
    else {
      error.value = message
    }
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

    <form class="space-y-5" autocomplete="on" @submit.prevent="handleSubmit">
      <div>
        <label for="email" class="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-muted">Email</label>
        <Input
          id="email"
          v-model="email"
          name="email"
          type="email"
          autocomplete="email"
          placeholder="jacques@visionlink.co.za"
        />
      </div>
      <div>
        <label for="password" class="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-muted">Password</label>
        <Input
          id="password"
          v-model="password"
          name="password"
          type="password"
          autocomplete="current-password"
          placeholder="••••••••"
        />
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
