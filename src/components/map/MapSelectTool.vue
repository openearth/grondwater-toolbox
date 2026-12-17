<template>
  <template v-for="tool in activeTools" :key="tool">
    <map-draw-control
      v-if="tool === 'draw'"
      :highlighted="highlightedTool === tool"
      :position="position"
      @toggle="changeTool(tool, $event)"
    />

    <map-marker-control
      v-else-if="tool === 'marker'"
      :active="activeTool === tool"
      :highlighted="highlightedTool === tool"
      :position="position"
      @error="onError"
      @toggle="changeTool(tool, $event)"
    />
  </template>
</template>

<script setup>
  defineProps({
    position: { type: String, default: undefined },
    activeTools: { type: Array, default: () => ['draw', 'marker'] },
    highlightedTool: { type: String, default: undefined },
  })

  const appStore = useAppStore()
  const activeTool = ref(null)

  function changeTool (id, active) {
    activeTool.value = active ? id : null
  }

  function onError (text) {
    appStore.setToastMessage({ text, type: 'error' })
  }
</script>
