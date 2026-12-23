<template>
  <v-dialog max-width="640" :model-value="!appStore.termsAndConditionsAccepted" persistent>
    <v-card>
      <v-card-title class="text-headline-small mb-2">
        Grondwater Toolbox
      </v-card-title>

      <div class="welcome-dialog__images">
        <img alt="OE logo" src="@/assets/img/OE_logo.png">
        <img alt="Deltares logo" src="@/assets/img/logo-m-2x.png">
      </div>

      <v-card-text>
        <div class="text-body-medium" v-html="legalHtml" />

        <v-checkbox
          v-model="accepted"
          label="Ik ga akkoord met de voorwaarden zoals hierboven beschreven"
        />
      </v-card-text>

      <v-card-actions class="px-6 pb-6">
        <v-spacer />

        <v-btn
          :color="accepted ? 'primary' : undefined"
          :disabled="!accepted"
          :variant="accepted ? 'flat' : 'text'"
          @click="appStore.setTermsAndConditionsAccepted(true)"
        >
          Accepteren
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
  import { legalHtml } from '@/content/legal'

  const appStore = useAppStore()
  const accepted = ref(false)
</script>

<style>
  .welcome-dialog__images {
    display: flex;
    padding: 0 1.5rem 1.5rem;
    align-items: flex-start;
  }

  .welcome-dialog__images img {
    width: 10rem;
    margin-right: 1rem;
  }
</style>
