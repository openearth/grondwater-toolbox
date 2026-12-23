<template>
  <v-stepper class="sidebar-progress" color="primary" flat :model-value="route.meta.step">
    <v-stepper-header>
      <template v-for="(step, index) in steps" :key="index">
        <v-stepper-item color="primary" :title="step" :value="index + 1" />
        <v-divider v-if="index !== steps.length - 1" />
      </template>
    </v-stepper-header>
  </v-stepper>
</template>

<script setup>
  const route = useRoute()
  const toolStore = useToolStore()

  const steps = computed(() => [
    ...toolStore.steps.filter(step => step.title).map(step => step.title),
    'Resultaat',
  ])
</script>

<style>
  .sidebar-progress {
    box-shadow: none !important;
    margin-left: -16px;
    margin-right: -16px;
  }

  .sidebar-progress .v-stepper-header {
    box-shadow: none;
  }

  .sidebar-progress .v-stepper-item {
    padding-inline: 16px;
  }

  .sidebar-progress .v-divider {
    margin-inline: 0;
  }
</style>
