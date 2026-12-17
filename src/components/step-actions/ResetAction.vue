<template>
  <v-btn icon="mdi-refresh" title="Resetten" @click="onClick" />
</template>

<script setup>
  const router = useRouter()
  const mapStore = useMapStore()

  // Going to the introduction clears the tool, map and profile (router guard).
  function onClick () {
    if (!confirm('Weet u zeker dat u opnieuw wilt beginnen?')) {
      return
    }
    mapStore.flyTo({ center: [5.2913, 52.1326], zoom: 6.5 })
    router.push({ name: 'tool-introduction' })
  }
</script>
