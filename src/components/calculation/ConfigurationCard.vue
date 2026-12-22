<template>
  <div class="configuration-card">
    <h3 class="text-title-large mb-2 d-flex align-center ga-1">
      <v-icon icon="mdi-vector-line" />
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
