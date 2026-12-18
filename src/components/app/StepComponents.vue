<template>
  <div v-if="renderComponents.length > 0" class="step-components">
    <template v-for="(item, index) in renderComponents" :key="index">
      <v-divider v-if="index > 0" class="my-6 step-components__divider" />
      <component :is="item.component" v-bind="item.props" />
    </template>
  </div>
</template>

<script setup>
  import MarkerConfiguration from '@/components/abstraction/MarkerConfiguration.vue'
  import MarkerNotification from '@/components/abstraction/MarkerNotification.vue'
  import MarkerPlaced from '@/components/abstraction/MarkerPlaced.vue'
  import SurfaceProfile from '@/components/abstraction/SurfaceProfile.vue'
  import SelectionConfiguration from '@/components/brl/SelectionConfiguration.vue'
  import PolygonSelectionConfiguration from '@/components/dig/PolygonSelectionConfiguration.vue'
  import PolygonDrainageSelectionConfiguration from '@/components/drainage/PolygonDrainageSelectionConfiguration.vue'
  import SelectionList from '@/components/selection-list/SelectionList.vue'

  // Components named in the tool settings. The others come with their tool.
  const COMPONENT_MAP = {
    'marker-configuration': MarkerConfiguration,
    'marker-notification': MarkerNotification,
    'marker-placed': MarkerPlaced,
    'polygon-drainage-selection-configuration': PolygonDrainageSelectionConfiguration,
    'polygon-selection-configuration': PolygonSelectionConfiguration,
    'selection-configuration': SelectionConfiguration,
    'selection-list': SelectionList,
    'surface-profile': SurfaceProfile,
  }

  const toolStore = useToolStore()

  const renderComponents = computed(() => (toolStore.currentStep?.components ?? [])
    .map(component => typeof component === 'string'
      ? { component: COMPONENT_MAP[component], props: {} }
      : { component: COMPONENT_MAP[component.name], props: component.props })
    .filter(item => item.component))
</script>

<style>
  .step-components__divider:last-child,
  .step-components__divider:first-child,
  .step-components__divider + .step-components__divider {
    display: none;
  }
</style>
