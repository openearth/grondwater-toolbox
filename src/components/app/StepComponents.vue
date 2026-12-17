<template>
  <div v-if="renderComponents.length > 0" class="step-components">
    <template v-for="(item, index) in renderComponents" :key="index">
      <v-divider v-if="index > 0" class="my-6 step-components__divider" />
      <component :is="item.component" v-bind="item.props" />
    </template>
  </div>
</template>

<script setup>
  import SelectionList from '@/components/selection-list/SelectionList.vue'

  // Components named in the tool settings. The others come with their tool.
  const COMPONENT_MAP = {
    'selection-list': SelectionList,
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
