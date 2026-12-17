<template>
  <v-btn
    :disabled="!profileStore.profile"
    icon="mdi-content-save"
    title="Selectie opslaan"
    @click="abstractionStore.saveProject()"
  />
</template>

<script setup>
  const abstractionStore = useAbstractionStore()
  const profileStore = useProfileStore()
</script>
