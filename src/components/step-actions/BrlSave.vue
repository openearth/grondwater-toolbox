<template>
  <v-btn
    :disabled="selectionsStore.selections.length === 0"
    icon="mdi-content-save"
    title="Selectie opslaan"
    @click="brlStore.saveProject(selectionsStore.selections)"
  />
</template>

<script setup>
  const brlStore = useBrlStore()
  const selectionsStore = useSelectionsStore()
</script>
