import { bbox } from '@turf/bbox'
import { levels, measures } from '@/config/brl'
import { getSystemData } from '@/services/wps'
import { saveJson } from '@/utils/download'

function withoutLoading (selection) {
  const rest = { ...selection }
  delete rest.loading
  return rest
}

// BRL calculation: the effect of measures in the water systems of the drawn areas.
// The settings per water system live on each selection (`selection.configuration`).
export const useBrlStore = defineStore('brl', () => {
  // Size of the model area in metres around the drawn areas.
  const extent = ref('1000')
  const error = ref(null)

  // One feature per area, as in the old app: every water system is sent, ticked or not,
  // and the chosen layer is not sent.
  function requestFeatures (selections) {
    const mapStore = useMapStore()
    return selections.map(selection => {
      const feature = mapStore.features.find(item => item.id === selection.id)
      if (!feature) {
        throw new Error(`De waterwegen van ${selection.name} zijn nog niet geladen.`)
      }
      const values = {}
      for (const { prefix } of Object.values(levels)) {
        for (const { value } of measures) {
          values[`${prefix}_${value}`] = '0.0'
        }
      }
      const [form] = selection.configuration
      for (const [level, { measure, difference }] of Object.entries(form.data)) {
        values[`${levels[level].prefix}_${measure}`] = Number.parseFloat(difference).toFixed(1)
      }
      return {
        id: feature.watersIdentifier || 1,
        extent: extent.value,
        geometry: selection.geometry,
        ...values,
      }
    })
  }

  // Returns true when result layers are available.
  async function calculateResult (selections) {
    const mapStore = useMapStore()
    mapStore.setLoadingWmsLayers(true)
    error.value = null
    try {
      const result = await getSystemData(requestFeatures(selections))
      if (!result) {
        throw new Error('De berekening gaf geen resultaat.')
      }
      mapStore.setLayers(result)
      return true
    } catch (error_) {
      error.value = error_
      useAppStore().setToastMessage({ type: 'error', text: error_.message })
      return false
    } finally {
      mapStore.setLoadingWmsLayers(false)
    }
  }

  // "Selectie opslaan": the drawn areas with their names and settings.
  function saveProject (selections) {
    saveJson({ selections: selections.map(selection => withoutLoading(selection)) })
  }

  // Areas in a saved file. Reads the current format and the older `selections.selections` one.
  function readProject (data) {
    const selections = Array.isArray(data?.selections) ? data.selections : data?.selections?.selections
    if (!Array.isArray(selections) || selections.length === 0) {
      throw new Error('Dit bestand bevat geen selecties.')
    }
    return selections.map(selection => withoutLoading(selection))
  }

  // Adds the areas of a saved file, fetches their waterways and zooms to them.
  function loadProject (selections) {
    const selectionsStore = useSelectionsStore()
    const mapStore = useMapStore()
    for (const selection of selections) {
      selectionsStore.addSelection(selection)
      mapStore.getFeature(selection)
    }
    mapStore.flyTo({ bounds: bbox({ type: 'FeatureCollection', features: selections }), padding: 50 })
  }

  function reset () {
    extent.value = '1000'
    error.value = null
  }

  return { extent, error, calculateResult, saveProject, readProject, loadProject, reset }
})
