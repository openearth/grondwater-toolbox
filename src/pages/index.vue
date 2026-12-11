<template>
  <app-map>
    <map-raster-layer v-if="showWaterways" :layer="waterwaysReferenceLayer" />
  </app-map>
</template>

<script setup>
  import { waterwaysReferenceLayer } from '@/services/geoserver'

  const showWaterways = Boolean(import.meta.env.VITE_GEOSERVER_BASE_URL)
</script>
