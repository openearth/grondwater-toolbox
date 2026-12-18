import { getDigData } from '@/services/wps'

// Dig calculation: the effect of digging out a primary water body.
export const useDigStore = defineStore('dig', () => {
  // Returns true when result layers are available.
  async function calculateResult ({ selection, extent, depth }) {
    const mapStore = useMapStore()
    mapStore.setLoadingWmsLayers(true)
    try {
      const result = await getDigData({
        type: 'FeatureCollection',
        name: selection.name,
        crs: {
          type: 'name',
          properties: { name: 'urn:ogc:def:crs:OGC:1.3:CRS84' },
        },
        features: [{
          type: selection.type,
          properties: {
            area: Number.parseFloat(extent),
            layer: '1',
            depth: Number.parseFloat(depth),
          },
          geometry: selection.geometry,
        }],
      })
      if (!result) {
        throw new Error('De berekening gaf geen resultaat.')
      }
      mapStore.setLayers(result)
      return true
    } catch (error) {
      useAppStore().setToastMessage({ type: 'error', text: error.message })
      return false
    } finally {
      mapStore.setLoadingWmsLayers(false)
    }
  }

  return { calculateResult }
})
