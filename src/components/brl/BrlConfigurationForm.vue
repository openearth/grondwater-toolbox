<template>
  <v-form v-model="valid" class="brl-configuration-form">
    <div class="brl-configuration-form__row brl-configuration-form__row--header">
      <div />
      <div>Niveau</div>
      <div>Maatregel</div>
      <div>Verschil</div>
      <div>Laag</div>
    </div>

    <div
      v-for="(row, level) in form.data"
      :key="level"
      class="brl-configuration-form__row"
      :class="{ 'brl-configuration-form__row--inactive': !row.enabled }"
    >
      <div class="d-flex justify-center">
        <v-checkbox-btn v-model="row.enabled" :aria-label="`Plaatsing ${levels[level].label}`" />
      </div>

      <div>{{ levels[level].label }}</div>

      <div>
        <v-tooltip location="bottom" max-width="400" :text="tooltip(level, row.measure)">
          <template #activator="{ props: tooltipProps }">
            <v-select
              v-model="row.measure"
              v-bind="tooltipProps"
              :aria-label="`Maatregel ${levels[level].label}`"
              density="compact"
              hide-details
              :items="measures"
              variant="underlined"
            >
              <template #item="{ props: itemProps, item }">
                <v-tooltip location="end" max-width="400" :text="tooltip(level, item.value)">
                  <template #activator="{ props: itemTooltipProps }">
                    <v-list-item v-bind="mergeProps(itemProps, itemTooltipProps)" />
                  </template>
                </v-tooltip>
              </template>
            </v-select>
          </template>
        </v-tooltip>
      </div>

      <div>
        <v-text-field
          v-model="row.difference"
          :aria-label="`Verschil ${levels[level].label}`"
          class="brl-configuration-form__difference"
          density="compact"
          hide-details="auto"
          :messages="rangeWarning(level, row)"
          :rules="[rules.required]"
          type="number"
          variant="underlined"
        />
      </div>

      <div>
        <v-select
          v-model="row.calculationLayer"
          :aria-label="`Laag ${levels[level].label}`"
          density="compact"
          hide-details
          :items="calculationLayers"
          variant="underlined"
        />
      </div>
    </div>
  </v-form>
</template>

<script setup>
  import { mergeProps } from 'vue'
  import { calculationLayers, levels, measureInfo, measures } from '@/config/brl'

  // Settings per water system of one drawn area. Rows that are not ticked are greyed out
  // but stay editable, as in the old app.
  const props = defineProps({
    selectionId: { type: String, required: true },
  })

  const selectionsStore = useSelectionsStore()

  const form = computed(() => selectionsStore.selections
    .find(selection => selection.id === props.selectionId)
    .configuration[0])
  const valid = ref(null)

  const rules = {
    required: value => !!value || 'Benodigd.',
  }

  function tooltip (level, measure) {
    return measureInfo[level]?.[measure]?.tooltip ?? 'Geen informatie beschikbaar'
  }

  // Only a warning: a value outside the range can still be calculated, as in the old app.
  function rangeWarning (level, { measure, difference }) {
    const [min, max] = measureInfo[level][measure].range
    const value = Number.parseFloat(difference)
    return value >= min && value <= max ? [] : [`Waarde moet tussen ${min} en ${max} meter vallen.`]
  }

  watch(valid, value => {
    form.value.valid = value === true
  }, { immediate: true })
</script>

<style>
  .brl-configuration-form {
    border: thin solid rgba(0, 0, 0, .12);
  }

  .brl-configuration-form__row {
    display: grid;
    grid-template-columns: 48px 96px 1fr 88px 72px;
    align-items: center;
  }

  .brl-configuration-form__row > div {
    align-self: stretch;
    display: flex;
    align-items: flex-start;
    min-height: 56px;
    padding: 8px;
    border: thin solid rgba(0, 0, 0, .12);
  }

  .brl-configuration-form__row > div > .v-input {
    width: 100%;
  }

  /* The level label has no field around it, so it needs the offset of the input text. */
  .brl-configuration-form__row:not(.brl-configuration-form__row--header) > div:nth-child(2) {
    padding-top: 16px;
  }

  .brl-configuration-form__row--header > div {
    min-height: 40px;
  }

  .brl-configuration-form__row--inactive > div {
    color: rgba(0, 0, 0, .4);
  }

  .brl-configuration-form__row--inactive .v-field {
    color: rgba(0, 0, 0, .4);
  }

  .brl-configuration-form__difference:not(.v-input--error) .v-messages__message {
    color: rgb(var(--v-theme-warning));
  }
</style>
