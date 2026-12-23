<template>
  <v-list v-if="mapStore.activeMarker" class="marker-placed">
    <v-list-item
      class="px-0"
      prepend-icon="mdi-map-marker"
      :subtitle="`Lng: ${longitude} - Lat: ${latitude}`"
      title="Geplaatste speld"
    >
      <template #append>
        <v-btn
          class="text-medium-emphasis"
          icon="mdi-delete"
          title="Delete marker"
          variant="text"
          @click="onDelete"
        />
      </template>
    </v-list-item>
  </v-list>
</template>

<script setup>
  const mapStore = useMapStore()
  const profileStore = useProfileStore()

  const longitude = computed(() => mapStore.activeMarker?.[0].toFixed(5))
  const latitude = computed(() => mapStore.activeMarker?.[1].toFixed(5))

  function onDelete () {
    profileStore.removeProfile()
    mapStore.resetWmsLayers()
    mapStore.setActiveMarker(null)
  }
</script>
