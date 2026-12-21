<template>
  <app-header>
    <template #actions>
      <step-actions />
    </template>

    <v-menu location="bottom end">
      <template #activator="{ props }">
        <v-btn icon="mdi-dots-vertical" v-bind="props" />
      </template>

      <v-list>
        <v-list-item :to="{ name: 'disclaimer' }">
          <v-list-item-title>Bijsluiter</v-list-item-title>
        </v-list-item>

        <v-list-item :to="{ name: 'about' }">
          <v-list-item-title>Over</v-list-item-title>
        </v-list-item>
      </v-list>
    </v-menu>
  </app-header>

  <app-sidebar />

  <v-main>
    <tool-map />
  </v-main>

  <welcome-dialog />
  <toast-message />
</template>
