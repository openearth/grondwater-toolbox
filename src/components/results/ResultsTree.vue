<template>
  <v-treeview
    class="results-tree"
    density="compact"
    item-title="name"
    item-value="id"
    :items="mapStore.layersGrouped"
    open-on-click
  >
    <template #prepend="{ item, isOpen }">
      <v-icon v-if="item.children" :icon="isOpen ? 'mdi-folder-open-outline' : 'mdi-folder-outline'" />

      <v-btn
        v-else
        :icon="mapStore.hiddenWmsLayers.includes(item.id) ? 'mdi-eye-off' : 'mdi-eye'"
        :title="mapStore.hiddenWmsLayers.includes(item.id) ? 'Laag tonen' : 'Laag verbergen'"
        variant="text"
        @click.stop="mapStore.toggleWmsLayer(item.id)"
      />
    </template>

    <template #title="{ item }">
      <span class="text-body-large">{{ capitalize(item.name) }}</span>
    </template>
  </v-treeview>
</template>

<script setup>
  const mapStore = useMapStore()

  function capitalize (text) {
    return text.charAt(0).toUpperCase() + text.slice(1)
  }
</script>
