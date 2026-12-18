<template>
  <v-alert
    v-if="!mapStore.activeMarker"
    density="compact"
    type="info"
    variant="outlined"
  >
    Selecteer een punt op de kaart waar u uw berekeningen op wilt uitvoeren.
  </v-alert>
</template>

<script setup>
  const mapStore = useMapStore()
</script>
