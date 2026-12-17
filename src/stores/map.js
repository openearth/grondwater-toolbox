import { getWatercourses } from '@/services/wps'
import { line } from '@/utils/map-layers'

// Map state shared by the tools (the old `mapbox` store).
export const useMapStore = defineStore('map', () => {
  const mapIsActive = ref(false)
  // [lng, lat] of the placed pin.
  const activeMarker = ref(null)
  // Waterways inside each drawn area, with the same id as the area.
  const features = ref([])
  const wmsLayers = ref([])
  // 'simple_select' lets the user draw; 'static' locks the drawn areas.
  const drawMode = ref('simple_select')
  const markerStatic = ref(false)

  function setMapIsActive (isActive) {
    mapIsActive.value = isActive
  }

  function setActiveMarker (coordinates) {
    activeMarker.value = coordinates
  }

  function setDrawMode (mode) {
    drawMode.value = mode
  }

  function setMarkerStatic (value) {
    markerStatic.value = value
  }

  function removeFeature (id) {
    features.value = features.value.filter(feature => feature.id !== id)
  }

  async function getFeature (feature) {
    const selectionsStore = useSelectionsStore()
    selectionsStore.setSelectionLoading(feature.id, true)
    try {
      const { watersCollection, watersIdentifier } = await getWatercourses({
        polygon: {
          id: feature.id,
          type: 'Feature',
          properties: {},
          geometry: feature.geometry,
        },
        bufferDist: '100',
      })
      features.value.push({
        ...line({
          id: feature.id,
          data: watersCollection,
          paint: {
            'line-width': 5,
            'line-color': '#000',
            'line-opacity': 0.8,
          },
        }),
        watersIdentifier,
      })
    } catch (error) {
      useAppStore().setToastMessage({ type: 'error', text: error.message })
    } finally {
      selectionsStore.setSelectionLoading(feature.id, false)
    }
  }

  function resetWmsLayers () {
    wmsLayers.value = []
  }

  function reset () {
    mapIsActive.value = false
    activeMarker.value = null
    features.value = []
    wmsLayers.value = []
    drawMode.value = 'simple_select'
    markerStatic.value = false
  }

  return {
    mapIsActive,
    activeMarker,
    features,
    wmsLayers,
    drawMode,
    markerStatic,
    setMapIsActive,
    setActiveMarker,
    setDrawMode,
    setMarkerStatic,
    removeFeature,
    getFeature,
    resetWmsLayers,
    reset,
  }
})
