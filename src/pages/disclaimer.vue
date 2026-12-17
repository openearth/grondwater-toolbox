<template>
  <div class="pa-4">
    <div class="text-body-1" v-html="legalHtml" />
  </div>
</template>

<script setup>
  import { legalHtml } from '@/content/legal'
</script>
