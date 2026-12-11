<template>
  <mapbox-source :id="layer.id" :options="{ type: 'raster', tiles: layer.tiles, tileSize: 256 }" />
  <mapbox-layer :id="`${layer.id}-layer`" :before-id="beforeId" :options="{ type: 'raster', source: layer.id }" />
</template>

<script setup>
  import { MapboxLayer, MapboxSource } from '@studiometa/vue-mapbox-gl'

  defineProps({
    layer: { type: Object, required: true },
    beforeId: { type: String, default: undefined },
  })
</script>
