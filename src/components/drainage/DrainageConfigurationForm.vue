<template>
  <v-form v-model="valid" class="drainage-configuration-form">
    <v-text-field
      v-model="data.buffer"
      label="Grootte modelgebied (in m rondom de getekende polygoon)"
      min="0"
      :rules="[rules.required, rules.minBuffer]"
      type="number"
    />

    <v-text-field
      v-model="data.drn_res"
      label="Geef drainage weerstand aan (in dagen)"
      min="0"
      :rules="[rules.required, rules.minResistance]"
      type="number"
    />

    <v-text-field
      v-model="data.drn_bodh"
      label="Geef drainage bodemhoogte aan (in m-NAP)"
      min="0"
      :rules="[rules.required]"
      type="number"
    />

    <v-select
      v-model="data.outres"
      :items="outresItems"
      label="Horizontale rekenresolutie (meter)"
      :rules="[rules.required]"
    />

    <v-select
      v-model="data.layer"
      :items="layerItems"
      label="Drainage toepassen in laag"
      :rules="[rules.required]"
    />
  </v-form>
</template>

<script setup>
  const props = defineProps({
    configurationId: { type: String, required: true },
  })

  const OUTRES = [25, 50, 125, 250]
  const LAYERS = [1, 2, 3, 4, 5, 6, 7]

  const drainageStore = useDrainageStore()

  const outresItems = OUTRES.map(value => ({ title: `${value}m`, value }))
  const layerItems = LAYERS.map(value => ({ title: `Laag ${value}`, value }))

  // The settings live in the store, so they stay when the user goes back a step.
  const data = computed(() => drainageStore.configurations
    .find(configuration => configuration.id === props.configurationId)
    .data)
  const valid = ref(null)

  const rules = {
    required: value => !!value || 'Benodigd.',
    minBuffer: value => value >= 500 || 'Een grootte van minimaal 500 meter is vereist.',
    minResistance: value => value > 0 || 'Een minimum van 1 dag is vereist.',
  }

  watch(valid, value => drainageStore.setValid(props.configurationId, value === true), { immediate: true })
</script>

<style>
  .drainage-configuration-form {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
</style>
