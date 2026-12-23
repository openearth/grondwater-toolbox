<template>
  <div
    v-if="settings"
    class="tool-maps"
    :class="{ 'tool-maps--active': mapStore.mapIsActive }"
  >
    <app-map :key="toolStore.toolId">
      <map-select-tool
        :active-tools="settings.tools"
        :highlighted-tool="settings.highlightedTool"
        position="top-left"
      />

      <map-search position="top-right" />

      <map-raster-layer
        v-if="showWaterways"
        :before-id="settings.waterwaysBeforeId"
        :layer="waterwaysReferenceLayer"
      />

      <map-water-systems v-if="settings.waterSystems" :before-id="resultsBeforeId" />

      <!-- Result layers sit below the waterways layer. -->
      <map-raster-layer
        v-for="layer in mapStore.activeWmsLayers"
        :key="layer.id"
        :before-id="resultsBeforeId"
        :layer="layer"
        :opacity="opacity / 100"
      />

      <template v-if="mapStore.activeWmsLayers.length > 0">
        <map-legend :layer="mapStore.activeWmsLayers[0].id" :url="mapStore.activeWmsLayers[0].baseUrl" />
        <map-opacity-control v-model="opacity" />
        <map-layer-info v-if="toolStore.currentStepNumber === 3" :layers="mapStore.activeWmsLayers" />
      </template>

      <map-selection-highlight />

      <map-fly-to />
    </app-map>
  </div>

  <div v-else class="tool-maps tool-maps--empty">
    <h3 class="text-headline-small">Map nog niet beschikbaar.</h3>
  </div>
</template>

<script setup>
  import { waterwaysReferenceLayer } from '@/services/geoserver'

  // Map settings per map name in the tool settings (the old tool-maps/*-map.vue).
  // The waterways layer sits below the drawn areas.
  const polygonMap = {
    tools: ['draw', 'marker'],
    highlightedTool: 'draw',
    waterwaysBeforeId: 'gl-draw-polygon-fill-inactive.cold',
  }
  const MAP_SETTINGS = {
    'abstraction-map': { tools: ['marker'], highlightedTool: 'marker', unlockWithMarker: true },
    'drainage-map': polygonMap,
    'brl-map': { ...polygonMap, waterSystems: true },
    'dig-map': polygonMap,
  }

  const toolStore = useToolStore()
  const mapStore = useMapStore()

  const showWaterways = Boolean(import.meta.env.VITE_GEOSERVER_BASE_URL)
  const settings = computed(() => MAP_SETTINGS[toolStore.config.map?.components?.[0]])
  const resultsBeforeId = computed(() => showWaterways
    ? `${waterwaysReferenceLayer.id}-layer`
    : settings.value?.waterwaysBeforeId)
  // Transparency slider in percent, for all result layers.
  const opacity = ref(100)
  // Like the old slider, it starts again at 100% once no result layer is shown.
  watch(() => mapStore.activeWmsLayers.length === 0, isEmpty => {
    if (isEmpty) {
      opacity.value = 100
    }
  })

  // Abstraction: step 2 opens once a pin is placed.
  watch(() => mapStore.activeMarker, marker => {
    if (!settings.value?.unlockWithMarker) {
      return
    }
    if (marker) {
      toolStore.removeLockedStep(2)
    } else {
      toolStore.addLockedStep(2)
    }
  })
</script>

<style>
  .tool-maps {
    position: relative;
    width: 100%;
    height: 100%;
    transition: opacity .3s ease-in-out, filter .3s ease-in-out;
    opacity: .5;
    pointer-events: none;
    filter: blur(2px);
  }

  .tool-maps--active {
    opacity: 1;
    pointer-events: all;
    filter: none;
  }

  .tool-maps .mapboxgl-control-container .mapboxgl-ctrl {
    pointer-events: none;
  }

  .tool-maps--active .mapboxgl-control-container .mapboxgl-ctrl {
    pointer-events: all;
  }

  .tool-maps--empty {
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 1;
    filter: none;
  }

  .mapboxgl-ctrl-group:not(:empty) {
    box-shadow: 0 0 5px 2px rgba(0, 0, 0, .12);
  }

  /* Tooltips on the map buttons */
  .mapboxgl-ctrl-group {
    overflow: initial !important;
  }

  .map-control-tooltip {
    position: relative;
  }

  .map-control-tooltip::before {
    display: none;
    content: attr(title);
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    padding: 4px 8px;
    border-radius: 4px;
    background: #3f51b5;
    color: #fff;
    font-size: 14px;
    font-family: 'Roboto', sans-serif;
    white-space: nowrap;
  }

  .map-control-tooltip--left::before {
    right: calc(100% + 10px);
  }

  .map-control-tooltip--right::before {
    left: calc(100% + 10px);
  }

  .map-control-tooltip:hover::before {
    display: block;
  }
</style>
