import { getDrainageData } from '@/services/wps'

// Starting values of a drawn area's drainage settings, as in the old app.
function defaultData () {
  return {
    buffer: '1000',
    layer: null,
    drn_res: 10,
    drn_bodh: 2.5,
    outres: 250,
  }
}

// Drainage calculation: the effect of drainage in the drawn areas.
export const useDrainageStore = defineStore('drainage', () => {
  // One entry per drawn area; `selection` is the area id.
  const configurations = ref([])
  // Total drainage change in m3/day of the last calculation.
  const drainageSum = ref(null)
  const error = ref(null)

  const valid = computed(() => configurations.value.every(configuration => configuration.valid))

  // Adds settings for new areas and drops those of deleted areas.
  function syncWithSelections (selections) {
    const ids = new Set(selections.map(selection => selection.id))
    const kept = configurations.value.filter(configuration => ids.has(configuration.selection))
    const added = selections
      .filter(selection => !kept.some(configuration => configuration.selection === selection.id))
      .map(selection => ({
        id: crypto.randomUUID(),
        selection: selection.id,
        valid: true,
        data: defaultData(),
      }))
    configurations.value = [...kept, ...added]
  }

  function setValid (id, value) {
    const configuration = configurations.value.find(item => item.id === id)
    if (configuration) {
      configuration.valid = value
    }
  }

  // Returns true when result layers are available.
  async function calculateResult (selections) {
    const mapStore = useMapStore()
    mapStore.setLoadingWmsLayers(true)
    error.value = null
    drainageSum.value = null
    try {
      const result = await getDrainageData({
        name: 'drainage',
        features: selections.map(selection => ({
          geometry: selection.geometry,
          properties: configurations.value.find(configuration => configuration.selection === selection.id).data,
        })),
      })
      if (!result?.layers) {
        throw new Error('De berekening gaf geen resultaat.')
      }
      drainageSum.value = result.waterstat ?? null
      mapStore.setLayers(result.layers)
      return true
    } catch (error_) {
      error.value = error_
      useAppStore().setToastMessage({ type: 'error', text: error_.message })
      return false
    } finally {
      mapStore.setLoadingWmsLayers(false)
    }
  }

  function reset () {
    configurations.value = []
    drainageSum.value = null
    error.value = null
  }

  return { configurations, drainageSum, error, valid, syncWithSelections, setValid, calculateResult, reset }
})
