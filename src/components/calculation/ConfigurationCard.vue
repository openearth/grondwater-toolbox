<template>
  <div class="configuration-card">
    <h3 class="configuration-card__title text-title-large mt-2 d-flex align-center ga-2">
      <v-icon class="text-medium-emphasis" icon="mdi-vector-line" size="20" />
      {{ title }}
    </h3>

    <slot />
  </div>
</template>

<script setup>
  // Settings of one drawn area in step 2.
  defineProps({
    title: { type: String, required: true },
  })
</script>

<style scoped>
.configuration-card__title {
  margin-bottom: 13px;
  padding-top: 4px;
}
</style>
