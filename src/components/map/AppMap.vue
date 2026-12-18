<template>
  <mapbox-map
    :access-token="accessToken"
    :center="center"
    :map-style="mapStyle"
    :style="{ height: 'calc(100vh - var(--v-layout-top, 0px) - var(--v-layout-bottom, 0px))' }"
    :zoom="zoom"
  >
    <slot />
    <mapbox-navigation-control :position="navigationPosition" />
  </mapbox-map>
</template>

<script setup>
  import { MapboxMap, MapboxNavigationControl } from '@studiometa/vue-mapbox-gl'
  import 'mapbox-gl/dist/mapbox-gl.css'

  defineProps({
    accessToken: { type: String, default: import.meta.env.VITE_MAPBOX_TOKEN },
    center: { type: Array, default: () => [5.2913, 52.1326] },
    zoom: { type: Number, default: 6.5 },
    mapStyle: { type: String, default: 'mapbox://styles/mapbox/streets-v11' },
    navigationPosition: { type: String, default: 'bottom-right' },
  })
</script>
