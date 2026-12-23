<template>
  <v-app-bar class="app-header" color="primary">
    <v-app-bar-title>
      <router-link class="text-white text-decoration-none" :to="{ name: 'home' }">
        Direct Online Grondwatereffect Tool (DOG Tool) - 3D grondwater effectberekening van ingrepen
      </router-link>
    </v-app-bar-title>

    <template v-if="$slots.actions">
      <v-spacer />
      <slot name="actions" />
    </template>

    <template #append>
      <slot />
    </template>
  </v-app-bar>
</template>

<style>
  .app-header .v-toolbar-title {
    flex: 0 1 auto;
    line-height: 1.5;
    margin-inline-start: 16px;
    min-width: 0;
  }

  .app-header .v-toolbar-title__placeholder {
    overflow: visible;
    text-overflow: clip;
    white-space: normal;
  }
</style>
