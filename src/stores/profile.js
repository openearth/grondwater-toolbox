import { getProfileData } from '@/services/wps'

// Soil profile at the placed pin (the old `abstraction.profile`).
export const useProfileStore = defineStore('profile', () => {
  const profile = ref(null)
  const loading = ref(false)
  const error = ref(null)

  async function loadProfile ({ lng, lat, width, height }) {
    loading.value = true
    error.value = null
    try {
      profile.value = await getProfileData({ lng, lat, width, height })
      return profile.value
    } catch (error_) {
      error.value = error_
      throw error_
    } finally {
      loading.value = false
    }
  }

  function removeProfile () {
    profile.value = null
  }

  function reset () {
    profile.value = null
    loading.value = false
    error.value = null
  }

  return { profile, loading, error, loadProfile, removeProfile, reset }
})
