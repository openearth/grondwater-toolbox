<template>
  <mapbox-source :id="layer.id" :options="{ type: 'raster', tiles: layer.tiles, tileSize: 256 }" />

  <mapbox-layer
    :id="layerId"
    :before-id="beforeId"
    :options="{ type: 'raster', source: layer.id, paint: { 'raster-opacity': opacity } }"
  />
</template>

<script setup>
  import { MapboxLayer, MapboxSource, useMap } from '@studiometa/vue-mapbox-gl'

  const props = defineProps({
    layer: { type: Object, required: true },
    beforeId: { type: String, default: undefined },
    // 0 to 1.
    opacity: { type: Number, default: 1 },
  })

  const { map } = useMap()
  const layerId = computed(() => `${props.layer.id}-layer`)

  // MapboxLayer only reads its options when it is added.
  watch(() => props.opacity, opacity => {
    if (map.value?.getLayer(layerId.value)) {
      map.value.setPaintProperty(layerId.value, 'raster-opacity', opacity)
    }
  })
</script>
