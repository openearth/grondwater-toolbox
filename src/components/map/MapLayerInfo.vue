<template>
  <div v-show="false">
    <div ref="content" class="map-layer-info">
      <template v-if="loading">Loading...</template>

      <table v-else>
        <thead>
          <tr>
            <th class="map-layer-info__name">Layer</th>
            <th class="map-layer-info__value">Value</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="row in rows" :key="row.name">
            <td>{{ row.name }}</td>
            <td>{{ formatValue(row.value) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
  import { useMap } from '@studiometa/vue-mapbox-gl'
  import mapboxgl from 'mapbox-gl'
  import { getFeatureInfo } from '@/services/geoserver'

  // Clicking the map shows the value of each visible result layer at that point.
  const props = defineProps({
    layers: { type: Array, required: true },
  })

  const { map } = useMap()
  const appStore = useAppStore()

  const content = ref(null)
  const loading = ref(false)
  const rows = ref([])
  const popup = new mapboxgl.Popup({ anchor: 'bottom', maxWidth: 'none' })
  let requestId = 0

  function formatValue (value) {
    return typeof value === 'number' ? value.toFixed(2) : ''
  }

  async function showInfo (event) {
    const { lng, lat } = event.lngLat
    const { x, y } = event.point
    const { width, height } = map.value.getCanvas()
    const id = ++requestId

    popup.remove()
    if (props.layers.length === 0) {
      appStore.setToastMessage({ text: 'No layers available for feature info.', type: 'warning' })
      return
    }

    loading.value = true
    popup.setLngLat([lng, lat]).setDOMContent(content.value).addTo(map.value)

    const results = await Promise.all(props.layers.map(layer =>
      getFeatureInfo({ layer: layer.id, lng, lat, x, y, width, height })
        .then(value => ({ name: layer.name, value }))
        .catch(error => ({ name: layer.name, error }))))

    // A newer click replaces this one.
    if (id !== requestId) {
      return
    }
    rows.value = results
    loading.value = false
  }

  onMounted(() => {
    map.value.on('click', showInfo)
  })

  onBeforeUnmount(() => {
    map.value?.off('click', showInfo)
    popup.remove()
  })
</script>

<style>
  .map-layer-info {
    width: 320px;
  }

  .map-layer-info table {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
  }

  .map-layer-info th {
    text-align: left;
    font-weight: bold;
  }

  .map-layer-info td {
    overflow-wrap: break-word;
    vertical-align: top;
  }

  .map-layer-info__name {
    width: 80%;
  }

  .map-layer-info__value {
    width: 20%;
  }
</style>
