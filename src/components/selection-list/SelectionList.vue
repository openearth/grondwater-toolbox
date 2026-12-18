<template>
  <v-alert v-if="selectionsStore.selections.length === 0" density="compact" type="info" variant="outlined">
    {{ textAlert }}
  </v-alert>

  <v-list v-else>
    <selection-list-item
      v-for="selection in selectionsStore.selections"
      :key="selection.id"
      :selection="selection"
    />
  </v-list>
</template>

<script setup>
  const route = useRoute()
  const toolStore = useToolStore()
  const mapStore = useMapStore()
  const selectionsStore = useSelectionsStore()

  const textAlert = computed(() => route.params.config === 'brl'
    ? 'Maak een polygoon over een of meerdere waterwegen op de kaart waar u uw berekeningen op wilt uitvoeren.'
    : 'Teken een polygoon')

  mapStore.resetWmsLayers()
  mapStore.setDrawMode('simple_select')
  mapStore.setMarkerStatic(false)

  watch(() => selectionsStore.selections.length, count => {
    if (count) {
      toolStore.removeLockedStep(2)
    } else {
      toolStore.addLockedStep(2)
    }
  }, { immediate: true })

  onBeforeUnmount(() => {
    mapStore.setDrawMode('static')
    mapStore.setMarkerStatic(true)
  })
</script>
