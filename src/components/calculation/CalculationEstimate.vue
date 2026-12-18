<template>
  <v-alert
    density="compact"
    :type="cells !== null && cells > MAX_ESTIMATED_CELLS ? 'error' : 'info'"
    variant="outlined"
  >
    <template v-if="cells === null">
      Er is nog geen schatting van het aantal cellen beschikbaar. Vul het modelgebied en de rekenresolutie in.
    </template>

    <template v-else>
      Het aantal rekencellen is {{ Math.ceil(cells).toLocaleString('nl-NL') }}
      (maximum: {{ MAX_ESTIMATED_CELLS.toLocaleString('nl-NL') }}).
      <template v-if="cells > MAX_ESTIMATED_CELLS">
        Verklein het modelgebied of kies een grotere rekenresolutie.
      </template>
    </template>
  </v-alert>
</template>

<script setup>
  import { MAX_ESTIMATED_CELLS } from '@/utils/calculation-estimate'

  defineProps({
    cells: { type: Number, default: null },
  })
</script>
