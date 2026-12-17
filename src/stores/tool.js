import { getToolConfig, toolIds } from '@/config/tools'

// The active tool and the state of its steps (the old `app.viewer*` state).
export const useToolStore = defineStore('tool', () => {
  const toolId = ref(toolIds[0])
  const currentStepNumber = ref(1)
  // Only the first step is open at the start.
  const stepsLocked = ref([2, 3])

  const config = computed(() => getToolConfig(toolId.value))
  const steps = computed(() => config.value.steps)
  const currentStep = computed(() => steps.value[currentStepNumber.value - 1])

  function setTool (id) {
    toolId.value = getToolConfig(id).id
  }

  function setCurrentStepNumber (step) {
    currentStepNumber.value = step
  }

  function addLockedStep (step) {
    if (!stepsLocked.value.includes(step)) {
      stepsLocked.value.push(step)
    }
  }

  function removeLockedStep (step) {
    stepsLocked.value = stepsLocked.value.filter(item => item !== step)
  }

  function reset () {
    currentStepNumber.value = 1
    stepsLocked.value = [2, 3]
  }

  return {
    toolId,
    currentStepNumber,
    stepsLocked,
    config,
    steps,
    currentStep,
    setTool,
    setCurrentStepNumber,
    addLockedStep,
    removeLockedStep,
    reset,
  }
})
