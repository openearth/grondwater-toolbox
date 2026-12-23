<template>
  <v-list-item class="px-0" prepend-icon="mdi-vector-line">
    <div class="d-flex align-center flex-nowrap">
      <form v-if="isEditing" class="flex-grow-1" @submit.prevent="onSave">
        <v-text-field
          v-model="name"
          autofocus
          density="compact"
          hide-details
          placeholder="Selectie naam"
          variant="underlined"
        />
      </form>

      <span v-else class="flex-grow-1 text-body-large">{{ selection.name }}</span>

      <div v-if="selection.loading" class="pr-1">
        <v-progress-circular color="grey" indeterminate :size="26" />
      </div>

      <template v-else>
        <v-btn
          v-if="isEditing"
          icon="mdi-check"
          title="Save selection name"
          variant="text"
          @click="onSave"
        />

        <v-btn
          v-else
          icon="mdi-pencil"
          title="Edit selection name"
          variant="text"
          @click="isEditing = true"
        />

        <v-btn
          icon="mdi-delete"
          title="Delete selection"
          variant="text"
          @click="onDelete"
        />
      </template>
    </div>
  </v-list-item>
</template>

<script setup>
  const props = defineProps({
    selection: { type: Object, required: true },
  })

  const mapStore = useMapStore()
  const selectionsStore = useSelectionsStore()

  const isEditing = ref(false)
  const name = ref(props.selection.name)

  // The draw control removes the area from the map when it leaves the list.
  function onDelete () {
    const { id } = props.selection
    selectionsStore.removeSelection(id)
    mapStore.removeFeature(id)
  }

  function onSave () {
    isEditing.value = false
    selectionsStore.editSelectionName(props.selection.id, name.value)
  }
</script>
