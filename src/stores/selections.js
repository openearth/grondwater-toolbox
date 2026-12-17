// Default settings of one waterway class in a BRL selection, as in the old app.
function defaultConfiguration () {
  return {
    enabled: false,
    difference: '0',
    calculationLayer: 1,
    measure: 'stageDiff',
  }
}

// Areas drawn on the map.
export const useSelectionsStore = defineStore('selections', () => {
  const selections = ref([])

  const loading = computed(() => selections.value.some(selection => selection.loading))

  function findSelection (id) {
    return selections.value.find(selection => selection.id === id)
  }

  function addSelection (selection) {
    selections.value.push({
      ...selection,
      name: selection.name || `Selectie #${selections.value.length + 1}`,
      configuration: selection.configuration || [{
        id: crypto.randomUUID(),
        valid: true,
        data: {
          main: { ...defaultConfiguration(), enabled: true },
          primary: defaultConfiguration(),
          secondary: defaultConfiguration(),
          tertiary: defaultConfiguration(),
        },
      }],
    })
  }

  function updateSelection (selection) {
    selections.value = selections.value.map(item => item.id === selection.id
      ? { ...item, ...selection, name: item.name }
      : item)
  }

  function removeSelection (id) {
    selections.value = selections.value.filter(selection => selection.id !== id)
  }

  function editSelectionName (id, name) {
    const selection = findSelection(id)
    if (selection) {
      selection.name = name
    }
  }

  function setSelectionLoading (id, value) {
    const selection = findSelection(id)
    if (selection) {
      selection.loading = value
    }
  }

  function reset () {
    selections.value = []
  }

  return {
    selections,
    loading,
    addSelection,
    updateSelection,
    removeSelection,
    editSelectionName,
    setSelectionLoading,
    reset,
  }
})
