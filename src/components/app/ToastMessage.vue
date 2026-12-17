<template>
  <v-snackbar
    :color="isError ? 'error' : undefined"
    elevation="24"
    location="bottom"
    :model-value="Boolean(appStore.toastMessage)"
    :timeout="2000"
    @update:model-value="value => !value && appStore.resetToastMessage()"
  >
    {{ appStore.toastMessage?.text }}
    <template v-if="!isError" #actions>
      <v-btn icon="mdi-close" title="Close message" @click="appStore.resetToastMessage()" />
    </template>
  </v-snackbar>
</template>

<script setup>
  const appStore = useAppStore()

  const isError = computed(() => appStore.toastMessage?.type === 'error')
</script>
