<template>
  <div class="pa-4 d-flex flex-column">
    <h2 class="text-headline-large">Resultaat</h2>

    <v-divider class="my-6" />

    <results-tree />

    <template v-if="drainageStore.drainageSum">
      <v-divider class="my-6" />

      <p class="text-title-large">
        Totaal drainage veranderingen: <code>{{ Number(drainageStore.drainageSum).toFixed(2) }} (m3/dag)</code>
      </p>
    </template>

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

      <template #end>
        <v-btn
          color="primary"
          :loading="exporting"
          variant="flat"
          @click="onExport"
        >
          Lagen exporteren
        </v-btn>
      </template>
    </sidebar-footer>
  </div>
</template>

<script setup>
  const router = useRouter()
  const toolStore = useToolStore()
  const mapStore = useMapStore()
  const drainageStore = useDrainageStore()

  const exporting = ref(false)

  if (mapStore.wmsLayers.length === 0) {
    router.push({ name: 'tool-introduction' })
  }

  toolStore.setCurrentStepNumber(3)
  mapStore.setMarkerStatic(true)

  async function onExport () {
    exporting.value = true
    try {
      await mapStore.exportLayers()
    } finally {
      exporting.value = false
    }
  }
</script>
