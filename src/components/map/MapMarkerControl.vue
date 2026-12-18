<template>
  <mapbox-marker
    v-if="mapStore.activeMarker"
    :key="mapStore.activeMarker.join(',')"
    color="#FF0000"
    :lng-lat="mapStore.activeMarker"
    :offset="[0, -18]"
  />
</template>

<script setup>
  import { MapboxMarker, useMap } from '@studiometa/vue-mapbox-gl'
  import { MapboxButtonControl } from '@/utils/mapbox-button-control'

  const props = defineProps({
    position: { type: String, default: undefined },
    active: { type: Boolean, default: false },
    highlighted: { type: Boolean, default: false },
  })

  const emit = defineEmits(['toggle', 'error'])

  const { map } = useMap()
  const route = useRoute()
  const mapStore = useMapStore()
  const profileStore = useProfileStore()

  const control = new MapboxButtonControl({
    className: `mapbox-gl-marker-control${props.highlighted ? ' mapbox-gl-marker-control--highlighted' : ''}`,
    icon: 'mdi-map-marker',
    eventHandler: toggleMarker,
    title: 'Plaats een speld op de kaart',
  })

  // The pin is placed only after the soil profile at that point has loaded.
  async function getCoordinates (event) {
    mapStore.resetWmsLayers()
    profileStore.removeProfile()

    const { lng, lat } = event.lngLat
    const { width, height } = map.value.getCanvas()
    let profile
    try {
      profile = await profileStore.loadProfile({ lng, lat, width, height })
    } catch (error) {
      emit('error', error.message)
      return
    }
    if (!profile) {
      return
    }

    mapStore.setActiveMarker([lng, lat])
  }

  function enableControl () {
    map.value.on('click', getCoordinates)
    map.value.getCanvas().style.cursor = 'crosshair'
  }

  function disableControl () {
    map.value.off('click', getCoordinates)
    map.value.getCanvas().style.cursor = ''
  }

  function toggleMarker () {
    if (mapStore.markerStatic) {
      return
    }
    emit('toggle', !props.active)
  }

  onMounted(() => {
    mapStore.resetWmsLayers()
    map.value.addControl(control, props.position)
    control.setDisabled(mapStore.markerStatic)
  })

  watch(() => mapStore.markerStatic, isStatic => {
    control.setDisabled(isStatic)
    if (isStatic && props.active) {
      disableControl()
      emit('toggle', false)
    }
  })

  watch(() => props.active, value => {
    if (value && mapStore.markerStatic) {
      emit('toggle', false)
      return
    }
    if (value) {
      enableControl()
    } else {
      disableControl()
    }
  })

  watch(() => route.fullPath, () => {
    disableControl()
    emit('toggle', false)
  })

  onBeforeUnmount(() => {
    disableControl()
    mapStore.setActiveMarker(null)
    map.value.removeControl(control)
  })
</script>

<style>
  .mapbox-gl-marker-control i::before {
    color: #000;
    font-size: 24px;
  }

  .mapbox-gl-marker-control--highlighted {
    background: #008fc5 !important;
    border-radius: 4px;
  }

  .mapbox-gl-marker-control--highlighted i::before {
    color: #fff;
  }

  .mapbox-gl-marker-control:disabled {
    opacity: 0.5 !important;
    cursor: not-allowed !important;
  }

  .mapbox-gl-marker-control:disabled i::before {
    color: #999 !important;
  }
</style>
