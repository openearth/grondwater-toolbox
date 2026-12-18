<template>
  <v-btn icon="mdi-folder-open" title="Selectie importeren" @click="input.click()" />

  <input
    ref="input"
    accept="application/json"
    class="d-none"
    type="file"
    @change="onFileInput"
  >
</template>

<script setup>
  const router = useRouter()
  const appStore = useAppStore()
  const brlStore = useBrlStore()

  const input = ref(null)

  // Like the old app: start over at the introduction with the areas of the file.
  async function onFileInput (event) {
    const [file] = event.target.files
    event.target.value = ''
    if (!file) {
      return
    }
    let selections
    try {
      selections = brlStore.readProject(JSON.parse(await file.text()))
    } catch (error) {
      appStore.setToastMessage({
        type: 'error',
        text: error instanceof SyntaxError ? 'Dit bestand kan niet worden gelezen.' : error.message,
      })
      return
    }
    // Going to the introduction clears the tool, map and selections (router guard).
    await router.push({ name: 'tool-introduction' })
    brlStore.loadProject(selections)
  }
</script>
