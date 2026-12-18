<template>
  <span />
</template>

<script setup>
  import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder'
  import { useMap } from '@studiometa/vue-mapbox-gl'
  import mapboxgl from 'mapbox-gl'
  import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css'

  const props = defineProps({
    position: { type: String, default: undefined },
    accessToken: { type: String, default: import.meta.env.VITE_MAPBOX_TOKEN },
  })

  const { map } = useMap()
  const geocoder = new MapboxGeocoder({
    accessToken: props.accessToken,
    mapboxgl,
    marker: false,
  })

  onMounted(() => {
    map.value.addControl(geocoder, props.position)
  })

  onBeforeUnmount(() => {
    map.value?.removeControl(geocoder)
  })
</script>

<style>
  .mapboxgl-ctrl-geocoder {
    box-shadow: 0 0 5px 2px rgba(0, 0, 0, .12);
  }
</style>
