import { getCoverage, resultTileUrl } from '@/services/geoserver'
import { getWatercourses } from '@/services/wps'
import { saveLayersZip } from '@/utils/download'
import { flattenLayers, parseLayersStructure } from '@/utils/layers-structure'
import { line } from '@/utils/map-layers'

// Map state shared by the tools (the old `mapbox` store).
export const useMapStore = defineStore('map', () => {
  const mapIsActive = ref(false)
  // [lng, lat] of the placed pin.
  const activeMarker = ref(null)
  // Waterways inside each drawn area, with the same id as the area.
  const features = ref([])
  // Result layers of the last calculation, as a folder tree and as a flat list.
  const layersGrouped = ref([])
  const wmsLayers = ref([])
  const hiddenWmsLayers = ref([])
  const loadingWmsLayers = ref(false)
  // Last requested camera move; the map component carries it out.
  const flyToRequest = ref(null)
  // 'simple_select' lets the user draw; 'static' locks the drawn areas.
  const drawMode = ref('simple_select')
  const markerStatic = ref(false)
  // Id of the drawn area whose settings card is hovered.
  const highlightedSelection = ref(null)

  function setHighlightedSelection (id) {
    highlightedSelection.value = id
  }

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

  const activeWmsLayers = computed(() => wmsLayers.value
    .filter(layer => !hiddenWmsLayers.value.includes(layer.id)))

  // `options` are Mapbox flyTo options, or `{ bounds, padding }` to fit an extent.
  function flyTo (options) {
    flyToRequest.value = { ...options }
  }

  // Only the first result layer is shown at the start, as in the old app.
  function setLayers (folders) {
    layersGrouped.value = parseLayersStructure(folders)
    wmsLayers.value = flattenLayers(layersGrouped.value).map(layer => ({
      ...layer,
      baseUrl: layer.url,
      tiles: [resultTileUrl({ url: layer.url, layer: layer.layer })],
    }))
    hiddenWmsLayers.value = wmsLayers.value.slice(1).map(layer => layer.id)
  }

  function toggleWmsLayer (id) {
    hiddenWmsLayers.value = hiddenWmsLayers.value.includes(id)
      ? hiddenWmsLayers.value.filter(hiddenId => hiddenId !== id)
      : [...hiddenWmsLayers.value, id]
  }

  function setLoadingWmsLayers (value) {
    loadingWmsLayers.value = value
  }

  // `layers.zip` with a GeoTIFF per result layer. Layers that fail to download are left out.
  async function exportLayers () {
    const results = await Promise.allSettled(wmsLayers.value.map(async layer => ({
      name: layer.id.split(':', 2)[1],
      data: await getCoverage(layer.id),
    })))
    const files = results.filter(result => result.status === 'fulfilled').map(result => result.value)
    if (files.length < results.length) {
      useAppStore().setToastMessage({
        type: 'warning',
        text: `${results.length - files.length} van de ${results.length} lagen konden niet worden gedownload.`,
      })
    }
    await saveLayersZip(files)
  }

  function resetWmsLayers () {
    wmsLayers.value = []
  }

  function reset () {
    mapIsActive.value = false
    activeMarker.value = null
    features.value = []
    layersGrouped.value = []
    wmsLayers.value = []
    hiddenWmsLayers.value = []
    loadingWmsLayers.value = false
    drawMode.value = 'simple_select'
    markerStatic.value = false
    highlightedSelection.value = null
  }

  return {
    mapIsActive,
    activeMarker,
    features,
    layersGrouped,
    wmsLayers,
    hiddenWmsLayers,
    activeWmsLayers,
    loadingWmsLayers,
    flyToRequest,
    drawMode,
    markerStatic,
    highlightedSelection,
    setHighlightedSelection,
    flyTo,
    setLayers,
    toggleWmsLayer,
    setLoadingWmsLayers,
    exportLayers,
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
