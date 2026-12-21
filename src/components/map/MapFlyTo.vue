<template>
  <span />
</template>

<script setup>
  import { useMap } from '@studiometa/vue-mapbox-gl'

  // Carries out the camera moves that stores ask for (map store `flyTo`).
  const { map } = useMap()
  const mapStore = useMapStore()

  watch(() => mapStore.flyToRequest, options => {
    if (!options) {
      return
    }
    const { bounds, ...rest } = options
    if (bounds) {
      map.value?.fitBounds(bounds, rest)
    } else {
      map.value?.flyTo(rest)
    }
  })
</script>
