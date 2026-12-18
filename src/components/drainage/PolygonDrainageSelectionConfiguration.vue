<template>
  <div class="polygon-drainage-selection-configuration">
    <configuration-card
      v-for="configuration in cards"
      :key="configuration.id"
      :title="configuration.name"
      @mouseenter="mapStore.setHighlightedSelection(configuration.selection)"
      @mouseleave="mapStore.setHighlightedSelection(null)"
    >
      <drainage-configuration-form :configuration-id="configuration.id" />
    </configuration-card>

    <calculation-estimate :cells="estimatedCells" />

    <div class="d-flex justify-space-between align-center">
      <v-alert
        v-if="mapStore.loadingWmsLayers"
        class="mb-0 py-1"
        density="compact"
        type="info"
        variant="outlined"
      >
        Let op! Dit kan even duren.
      </v-alert>

      <v-btn
        class="ml-auto"
        color="primary"
        :disabled="!canCalculate"
        :loading="mapStore.loadingWmsLayers"
        variant="flat"
        @click="calculate"
      >
        Berekenen
      </v-btn>
    </div>

    <v-alert
      v-if="mapStore.wmsLayers.length > 0"
      density="compact"
      type="info"
      variant="outlined"
    >
      Klik op een punt op de kaart om de waarde te zien.
    </v-alert>
  </div>
</template>

<script setup>
  import { bbox } from '@turf/bbox'
  import DrainageConfigurationForm from '@/components/drainage/DrainageConfigurationForm.vue'
  import { estimateDrainageCells, MAX_ESTIMATED_CELLS } from '@/utils/calculation-estimate'

  const router = useRouter()
  const mapStore = useMapStore()
  const toolStore = useToolStore()
  const selectionsStore = useSelectionsStore()
  const drainageStore = useDrainageStore()

  // Card titles follow the area names from step 1.
  const cards = computed(() => drainageStore.configurations.map(configuration => ({
    ...configuration,
    name: selectionsStore.selections.find(selection => selection.id === configuration.selection)?.name ?? '',
  })))

  const estimatedCells = computed(() => estimateDrainageCells(selectionsStore.selections, drainageStore.configurations))

  const canCalculate = computed(() => drainageStore.valid
    && !mapStore.loadingWmsLayers
    && estimatedCells.value !== null
    && estimatedCells.value <= MAX_ESTIMATED_CELLS)

  // Coming back to this step clears the earlier results, as in the old app.
  mapStore.resetWmsLayers()
  drainageStore.syncWithSelections(selectionsStore.selections)
  if (selectionsStore.selections.length === 0) {
    router.push({ name: 'tool-introduction' })
  } else {
    mapStore.setDrawMode('static')
    mapStore.flyTo({
      bounds: bbox({ type: 'FeatureCollection', features: selectionsStore.selections }),
      padding: 50,
    })
  }

  watch(() => mapStore.wmsLayers.length, length => {
    if (length > 0) {
      toolStore.removeLockedStep(3)
    } else {
      toolStore.addLockedStep(3)
    }
  }, { immediate: true })

  onBeforeUnmount(() => mapStore.setHighlightedSelection(null))

  async function calculate () {
    mapStore.resetWmsLayers()
    const done = await drainageStore.calculateResult(selectionsStore.selections)
    if (done) {
      router.push({ name: 'tool-step-3' })
    }
  }
</script>

<style>
  .polygon-drainage-selection-configuration {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
</style>
