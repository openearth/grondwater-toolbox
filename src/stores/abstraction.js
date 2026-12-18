import { getAbstractionData } from '@/services/wps'
import { saveJson } from '@/utils/download'

// Abstraction calculation: the effect of pumping water at the placed pin.
export const useAbstractionStore = defineStore('abstraction', () => {
  const error = ref(null)

  // Returns true when result layers are available.
  async function calculateResult ({ area, coordinates, layer, outres, abstraction }) {
    const mapStore = useMapStore()
    mapStore.setLoadingWmsLayers(true)
    error.value = null
    try {
      const folders = await getAbstractionData({ area, coordinates, layer, outres, abstraction })
      if (!folders) {
        throw new Error('De berekening gaf geen resultaat.')
      }
      mapStore.setLayers(folders)
      return true
    } catch (error_) {
      error.value = error_
      useAppStore().setToastMessage({ type: 'error', text: error_.message })
      return false
    } finally {
      mapStore.setLoadingWmsLayers(false)
    }
  }

  // "Selectie opslaan": the pin, the result layers and the soil profile as JSON.
  function saveProject () {
    const mapStore = useMapStore()
    const profileStore = useProfileStore()
    saveJson({
      mapbox: {
        activeMarker: mapStore.activeMarker,
        layersGrouped: mapStore.layersGrouped,
        wmsLayers: mapStore.wmsLayers,
        hiddenWmsLayers: mapStore.hiddenWmsLayers,
      },
      profile: profileStore.profile,
    })
  }

  function reset () {
    error.value = null
  }

  return { error, calculateResult, saveProject, reset }
})
