<template>
  <div class="pa-4">
    <div class="text-body-large" v-html="legalHtml" />
  </div>
</template>

<script setup>
  import { legalHtml } from '@/content/legal'
</script>
