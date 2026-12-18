<template>
  <v-app-bar class="app-header" color="primary">
    <v-app-bar-title>
      <router-link class="text-white text-decoration-none" :to="{ name: 'home' }">
        Direct Online Grondwatereffect Tool (DOG Tool) - 3D grondwater effectberekening van ingrepen
      </router-link>
    </v-app-bar-title>

    <template #append>
      <slot />
    </template>
  </v-app-bar>
</template>
