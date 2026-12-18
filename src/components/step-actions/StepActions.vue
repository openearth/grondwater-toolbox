<template>
  <div v-if="renderComponents.length > 0" class="step-actions">
    <component :is="component" v-for="(component, index) in renderComponents" :key="index" />
  </div>
</template>

<script setup>
  import AbstractionSave from '@/components/step-actions/AbstractionSave.vue'
  import BrlLoad from '@/components/step-actions/BrlLoad.vue'
  import BrlSave from '@/components/step-actions/BrlSave.vue'
  import ResetAction from '@/components/step-actions/ResetAction.vue'

  // Top bar buttons named in `actions` of each step in the tool settings.
  const COMPONENT_MAP = {
    abstraction: {
      reset: ResetAction,
      save: AbstractionSave,
    },
    brl: {
      load: BrlLoad,
      reset: ResetAction,
      save: BrlSave,
    },
  }

  const route = useRoute()
  const toolStore = useToolStore()

  const renderComponents = computed(() => {
    if (!String(route.name).startsWith('tool-step')) {
      return []
    }
    return (toolStore.currentStep?.actions ?? [])
      .map(action => COMPONENT_MAP[toolStore.toolId]?.[action])
      .filter(Boolean)
  })
</script>

<style>
  .step-actions {
    display: flex;
    gap: 4px;
  }
</style>
