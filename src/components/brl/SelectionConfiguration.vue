<template>
  <div class="selection-configuration">
    <v-text-field
      v-model="brlStore.extent"
      label="Grootte modelgebied (in m rondom de getekende polygoon)"
      min="0"
      :rules="[rules.required, rules.minExtent]"
      type="number"
    />

    <configuration-card
      v-for="selection in selectionsStore.selections"
      :key="selection.id"
      :title="selection.name"
      @mouseenter="mapStore.setHighlightedSelection(selection.id)"
      @mouseleave="mapStore.setHighlightedSelection(null)"
    >
      <brl-configuration-form :selection-id="selection.id" />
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
  import BrlConfigurationForm from '@/components/brl/BrlConfigurationForm.vue'
  import { DEFAULT_RESOLUTION, estimatePolygonCells, MAX_ESTIMATED_CELLS } from '@/utils/calculation-estimate'

  const router = useRouter()
  const mapStore = useMapStore()
  const toolStore = useToolStore()
  const selectionsStore = useSelectionsStore()
  const brlStore = useBrlStore()

  const rules = {
    required: value => !!value || 'Benodigd.',
    minExtent: value => value >= 500 || 'Een grootte van minimaal 500 meter is vereist.',
  }

  const extentValid = computed(() => Object.values(rules).every(rule => rule(brlStore.extent) === true))

  const estimatedCells = computed(() => estimatePolygonCells(
    selectionsStore.selections,
    selectionsStore.selections.map(() => brlStore.extent),
    DEFAULT_RESOLUTION,
  ))

  // Waiting for the waterways of each area as well: the calculation needs their id.
  const canCalculate = computed(() => extentValid.value
    && selectionsStore.selections.every(selection => selection.configuration.every(form => form.valid))
    && !selectionsStore.loading
    && !mapStore.loadingWmsLayers
    && estimatedCells.value !== null
    && estimatedCells.value <= MAX_ESTIMATED_CELLS)

  // Coming back to this step clears the earlier results, as in the old app.
  mapStore.resetWmsLayers()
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
    const done = await brlStore.calculateResult(selectionsStore.selections)
    if (done) {
      router.push({ name: 'tool-step-3' })
    }
  }
</script>

<style>
  .selection-configuration {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
</style>
