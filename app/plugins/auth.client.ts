export default defineNuxtPlugin(() => {
  const { fetchUser } = useAuth()
  fetchUser()
})
