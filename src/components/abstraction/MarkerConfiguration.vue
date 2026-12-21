<template>
  <div class="marker-configuration">
    <v-form v-model="valid">
      <v-text-field
        v-model="subtraction"
        label="Hoeveelheid onttrekking (m³/dag)"
        min="500"
        :rules="[rules.required]"
        type="number"
      />

      <v-text-field
        v-model="area"
        label="Grootte modelgebied (in m rondom locatie)"
        min="0"
        :rules="[rules.required, rules.notZero, rules.minExtent]"
        type="number"
      />

      <v-select
        v-model="selectedOutres"
        :items="outresItems"
        label="Horizontale rekenresolutie"
        :rules="[rules.required]"
      />

      <v-select
        v-model="selectedLayer"
        :items="layerItems"
        label="Onttrekking toepassen in laag"
        :rules="[rules.required]"
      />
    </v-form>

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
  </div>
</template>

<script setup>
  import { estimatePointCells, MAX_ESTIMATED_CELLS } from '@/utils/calculation-estimate'

  const OUTRES = [25, 50, 125, 250]
  const LAYERS = [1, 2, 3, 4, 5, 6, 7]

  const router = useRouter()
  const mapStore = useMapStore()
  const toolStore = useToolStore()
  const abstractionStore = useAbstractionStore()

  const outresItems = OUTRES.map(value => ({ title: `${value}m`, value }))
  const layerItems = LAYERS.map(value => ({ title: `Laag ${value}`, value }))

  const area = ref(0)
  const subtraction = ref(500)
  const selectedOutres = ref(250)
  const selectedLayer = ref(null)
  const valid = ref(false)

  const rules = {
    required: value => !!value || 'Benodigd.',
    notZero: value => value !== '0' || 'Waarde mag niet 0 zijn.',
    minExtent: value => Number.parseFloat(value) >= 500 || 'Een grootte van minimaal 500 meter is vereist.',
  }

  const estimatedCells = computed(() => estimatePointCells(area.value, selectedOutres.value))

  const canCalculate = computed(() => valid.value
    && !mapStore.loadingWmsLayers
    && estimatedCells.value !== null
    && estimatedCells.value <= MAX_ESTIMATED_CELLS)

  // The zoom level after calculating depends on the model area.
  const zoomLevel = computed(() => {
    const size = Number.parseInt(area.value, 10)
    if (size <= 1000) {
      return 13
    }
    if (size <= 5000) {
      return 12
    }
    if (size <= 10_000) {
      return 11
    }
    return 10
  })

  // Coming back to this step clears the earlier results, as in the old app.
  mapStore.resetWmsLayers()
  if (!mapStore.activeMarker) {
    router.push({ name: 'tool-introduction' })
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
    const [lng, lat] = mapStore.activeMarker

    const done = await abstractionStore.calculateResult({
      area: Number.parseInt(area.value, 10),
      coordinates: [lng, lat],
      outres: Number.parseInt(selectedOutres.value, 10),
      layer: Number.parseInt(selectedLayer.value, 10),
      abstraction: Number.parseInt(subtraction.value, 10),
    })
    if (!done) {
      return
    }

    mapStore.flyTo({ center: [lng, lat], zoom: zoomLevel.value })
    router.push({ name: 'tool-step-3' })
  }
</script>
