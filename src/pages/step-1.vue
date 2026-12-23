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
          prepend-icon="mdi-chevron-left"
          :to="{ name: 'tool-introduction' }"
          variant="flat"
        >
          Vorige
        </v-btn>
      </template>

      <template #end>
        <v-btn
          append-icon="mdi-chevron-right"
          color="primary"
          :disabled="toolStore.stepsLocked.includes(2)"
          :to="{ name: 'tool-step-2' }"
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

  toolStore.setCurrentStepNumber(1)
  // Placing a pin is possible in this step only.
  mapStore.setMarkerStatic(false)
</script>
