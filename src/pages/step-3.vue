<template>
  <div class="pa-4 d-flex flex-column">
    <h2 class="text-h4">Resultaat</h2>

    <v-divider class="my-6" />

    <sidebar-footer>
      <template #start>
        <v-btn
          color="primary"
          :disabled="toolStore.stepsLocked.includes(2)"
          prepend-icon="mdi-chevron-left"
          :to="{ name: 'tool-step-2' }"
          variant="flat"
        >
          Vorige
        </v-btn>
      </template>
    </sidebar-footer>
  </div>
</template>

<script setup>
  // The result layers, their export and the drainage total come with the tools.
  const router = useRouter()
  const toolStore = useToolStore()
  const mapStore = useMapStore()

  if (mapStore.wmsLayers.length === 0) {
    router.push({ name: 'tool-introduction' })
  }

  toolStore.setCurrentStepNumber(3)
  mapStore.setMarkerStatic(true)
</script>
