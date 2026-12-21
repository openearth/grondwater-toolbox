<template>
  <div class="polygon-selection-configuration">
    <v-text-field
      v-model="extent"
      label="Grootte modelgebied (in m rondom de getekende polygoon)"
      min="0"
      :rules="[rules.required, rules.minExtent]"
      type="number"
    />

    <v-text-field
      v-model="depth"
      label="Geef een weg te graven diepte aan (m)"
      min="0"
      :rules="[rules.required, rules.minDepth]"
      type="number"
    />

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
  import { DEFAULT_RESOLUTION, estimatePolygonCells, MAX_ESTIMATED_CELLS } from '@/utils/calculation-estimate'

  const router = useRouter()
  const mapStore = useMapStore()
  const toolStore = useToolStore()
  const selectionsStore = useSelectionsStore()
  const digStore = useDigStore()

  // Both fields start again each time this step opens, as in the old app.
  const extent = ref('1000')
  const depth = ref('10')

  const rules = {
    required: value => !!value || 'Benodigd.',
    minExtent: value => value >= 500 || 'Een grootte van minimaal 500 meter is vereist.',
    minDepth: value => value >= 0 || 'Een grootte van minimaal 0 meter is vereist.',
  }

  const extentValid = computed(() => rules.required(extent.value) === true && rules.minExtent(extent.value) === true)

  // Only the first area is calculated, as in the old app.
  const firstSelection = computed(() => selectionsStore.selections.slice(0, 1))

  const estimatedCells = computed(() => estimatePolygonCells(
    firstSelection.value,
    firstSelection.value.map(() => extent.value),
    DEFAULT_RESOLUTION,
  ))

  // As in the old app, the depth field does not block Berekenen.
  const canCalculate = computed(() => extentValid.value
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

  async function calculate () {
    mapStore.resetWmsLayers()
    const done = await digStore.calculateResult({
      selection: selectionsStore.selections[0],
      extent: extent.value,
      depth: depth.value,
    })
    if (done) {
      router.push({ name: 'tool-step-3' })
    }
  }
</script>

<style>
  .polygon-selection-configuration {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
</style>
