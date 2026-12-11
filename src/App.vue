<template>
  <v-app>
    <v-app-bar color="primary">
      <v-app-bar-title>Grondwater Toolbox</v-app-bar-title>
    </v-app-bar>

    <v-main>
      <router-view />
    </v-main>

    <v-footer app class="d-flex align-center ga-6" color="white">
      <img alt="Deltares" class="logo" src="@/assets/img/deltares-logo.png">
      <img alt="Rijkswaterstaat" class="logo" src="@/assets/img/Rijkswaterstaat_logo.png">
    </v-footer>
  </v-app>
</template>

<script setup>
  //
</script>

<style scoped>
  .logo {
    height: 48px;
  }
</style>
