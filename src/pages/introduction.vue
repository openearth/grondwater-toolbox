<template>
  <div class="pa-4 d-flex flex-column">
    <h2 class="text-headline-large">Introductie</h2>

    <v-divider class="my-6" />

    <div class="text-body-large" v-html="toolStore.config.introduction" />

    <v-divider class="my-6" />

    <sidebar-footer>
      <template #end>
        <v-btn
          append-icon="mdi-chevron-right"
          class="ml-auto"
          color="primary"
          :to="{ name: 'tool-step-1' }"
          variant="flat"
        >
          Volgende
        </v-btn>
      </template>
    </sidebar-footer>
  </div>
</template>

<script setup>
  const toolStore = useToolStore()
</script>
