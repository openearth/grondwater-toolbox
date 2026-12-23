<template>
  <div class="map-opacity-control">
    <label class="map-opacity-control__label text-body-medium" for="opacity">
      Transparantie: {{ model }}%
    </label>

    <input
      id="opacity"
      v-model.number="model"
      class="map-opacity-control__input"
      max="100"
      min="0"
      type="range"
    >
  </div>
</template>

<script setup>
  // Percentage 0 to 100.
  const model = defineModel({ type: Number, default: 100 })
</script>

<style>
  .map-opacity-control {
    display: flex;
    position: absolute;
    z-index: 100;
    bottom: 36px;
    left: 220px;
    flex-direction: column;
    width: 200px;
    padding: 16px;
    border-radius: 4px;
    background-color: #ffffff;
    box-shadow: 0 0 5px 2px rgba(0, 0, 0, .12);
  }

  .map-opacity-control__label {
    display: flex;
    margin-bottom: 0.25rem;
  }
</style>
