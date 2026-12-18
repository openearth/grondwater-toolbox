<template>
  <div class="map-water-systems">
    <v-btn
      :append-icon="open ? 'mdi-chevron-up' : 'mdi-chevron-down'"
      block
      class="map-water-systems__toggle text-none"
      variant="text"
      @click="open = !open"
    >
      Watersystemen
    </v-btn>

    <template v-if="open">
      <v-btn
        v-for="system in systems"
        :key="system.layer"
        :aria-label="`Zichtbaarheid van de kaartlaag voor het ${system.label} watersysteem`"
        block
        class="map-water-systems__item text-none"
        color="primary"
        :prepend-icon="active.includes(system.layer) ? 'mdi-eye' : 'mdi-eye-off'"
        variant="plain"
        @click="toggle(system.layer)"
      >
        {{ system.label }}
      </v-btn>
    </template>
  </div>

  <map-raster-layer
    v-for="layer in activeLayers"
    :key="layer.id"
    :before-id="beforeId"
    :layer="layer"
  />
</template>

<script setup>
  import { waterSystemLayers } from '@/config/brl'
  import { waterSystemLayer } from '@/services/geoserver'

  // "Watersystemen" box of BRL: each eye shows or hides that water system on the map.
  // All are hidden at the start, as in the old app.
  defineProps({
    beforeId: { type: String, default: undefined },
  })

  const systems = waterSystemLayers
  const open = ref(false)
  const active = ref([])

  const activeLayers = computed(() => active.value.map(layer => waterSystemLayer(layer)))

  function toggle (layer) {
    active.value = active.value.includes(layer)
      ? active.value.filter(item => item !== layer)
      : [...active.value, layer]
  }
</script>

<style>
  .map-water-systems {
    position: absolute;
    z-index: 100;
    top: 92px;
    left: 10px;
    display: flex;
    flex-direction: column;
    width: 180px;
    overflow: hidden;
    border-radius: 4px;
    background-color: #ffffff;
    box-shadow: 0 0 5px 2px rgba(0, 0, 0, .12);
  }

  .map-water-systems .v-btn {
    justify-content: flex-start;
  }

  .map-water-systems__toggle .v-btn__append {
    margin-inline-start: auto;
  }

  .map-water-systems__item {
    padding-inline-start: 24px;
  }
</style>
