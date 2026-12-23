<template>
  <div class="pa-4 d-flex flex-column">
    <h2 class="text-headline-large">{{ toolStore.currentStep?.title }}</h2>

    <v-divider class="my-6" />

    <step-components />

    <v-divider class="my-6" />

    <sidebar-footer>
      <template #start>
        <v-btn
          color="primary"
          :disabled="toolStore.stepsLocked.includes(1)"
          prepend-icon="mdi-chevron-left"
          :to="{ name: 'tool-step-1' }"
          variant="flat"
        >
          Vorige
        </v-btn>
      </template>

      <template #end>
        <v-btn
          append-icon="mdi-chevron-right"
          color="primary"
          :disabled="toolStore.stepsLocked.includes(3)"
          :to="{ name: 'tool-step-3' }"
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
  const mapStore = useMapStore()

  toolStore.setCurrentStepNumber(2)
  mapStore.setMarkerStatic(true)
</script>
