<template>
  <div v-if="profileStore.profile" class="surface-profile">
    <h2 v-if="!hideTitle" class="text-headline-large">Profiel ondergrond</h2>
    <marker-placed />
    <v-divider class="mb-6" />
    <profile-chart />
  </div>
</template>

<script setup>
  defineProps({
    hideTitle: { type: Boolean, default: false },
  })

  const profileStore = useProfileStore()
</script>
