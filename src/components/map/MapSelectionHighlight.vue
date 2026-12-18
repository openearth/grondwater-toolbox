<template>
  <template v-if="selection">
    <mapbox-source
      :id="SOURCE_ID"
      :key="selection.id"
      :options="{ type: 'geojson', data: { type: 'Feature', properties: {}, geometry: selection.geometry } }"
    />

    <mapbox-layer
      :id="`${SOURCE_ID}-layer`"
      :key="`${selection.id}-layer`"
      :options="{ type: 'line', source: SOURCE_ID, paint: { 'line-color': '#f79502', 'line-width': 3 } }"
    />
  </template>
</template>

<script setup>
  import { MapboxLayer, MapboxSource } from '@studiometa/vue-mapbox-gl'

  // Orange outline of the drawn area whose settings card is hovered.
  const SOURCE_ID = 'highlighted-selection'

  const mapStore = useMapStore()
  const selectionsStore = useSelectionsStore()

  const selection = computed(() => selectionsStore.selections
    .find(item => item.id === mapStore.highlightedSelection && item.geometry))
</script>
