<template>
  <span />
</template>

<script setup>
  import MapboxDraw from '@mapbox/mapbox-gl-draw'
  import { useMap } from '@studiometa/vue-mapbox-gl'
  import { StaticMode } from '@/utils/draw-static-mode'
  import drawStyle from '@/utils/draw-style'
  import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css'

  const props = defineProps({
    position: { type: String, default: undefined },
    highlighted: { type: Boolean, default: false },
  })

  const emit = defineEmits(['toggle'])

  const { map } = useMap()
  const mapStore = useMapStore()
  const selectionsStore = useSelectionsStore()

  const draw = new MapboxDraw({
    displayControlsDefault: false,
    controls: { polygon: true },
    defaultMode: 'simple_select',
    modes: { ...MapboxDraw.modes, static: StaticMode },
    styles: drawStyle,
  })

  function onModeChange () {
    emit('toggle', true)
  }

  function onCreate (event) {
    const [feature] = event.features
    selectionsStore.addSelection(feature)
    mapStore.getFeature(feature)
  }

  function onUpdate (event) {
    const [feature] = event.features
    if (selectionsStore.selections.length === 0) {
      selectionsStore.addSelection(feature)
    } else {
      selectionsStore.updateSelection(feature)
    }
    mapStore.removeFeature(feature.id)
    mapStore.getFeature(feature)
  }

  onMounted(() => {
    map.value.addControl(draw, props.position)

    const drawButton = map.value.getContainer().querySelector('.mapbox-gl-draw_ctrl-draw-btn')
    drawButton.setAttribute('title', 'Teken een polygoon')
    drawButton.classList.add('map-control-tooltip', 'map-control-tooltip--right')
    if (props.highlighted) {
      drawButton.classList.add('mapbox-gl-draw_ctrl-draw-btn--highlighted')
    }

    if (mapStore.drawMode !== 'simple_select') {
      draw.changeMode(mapStore.drawMode)
    }

    map.value.on('draw.modechange', onModeChange)
    map.value.on('draw.create', onCreate)
    map.value.on('draw.update', onUpdate)
  })

  watch(() => mapStore.drawMode, mode => draw.changeMode(mode))

  // Keep the areas on the map in line with the selections: remove deleted ones and
  // add ones that come from elsewhere (an imported file).
  watch(() => selectionsStore.selections.map(selection => selection.id), ids => {
    const drawnIds = new Set(draw.getAll().features.map(feature => feature.id))
    for (const id of drawnIds) {
      if (!ids.includes(id)) {
        draw.delete(id)
      }
    }
    for (const selection of selectionsStore.selections) {
      if (!drawnIds.has(selection.id)) {
        draw.add({
          type: 'Feature',
          id: selection.id,
          properties: selection.properties ?? {},
          geometry: selection.geometry,
        })
      }
    }
  })

  onBeforeUnmount(() => {
    map.value.off('draw.modechange', onModeChange)
    map.value.off('draw.create', onCreate)
    map.value.off('draw.update', onUpdate)
    map.value.removeControl(draw)
  })
</script>

<style>
  .mapbox-gl-draw_ctrl-draw-btn.mapbox-gl-draw_polygon {
    border-radius: 4px;
    background-color: #fff;
  }

  .mapbox-gl-draw_ctrl-draw-btn.mapbox-gl-draw_polygon:disabled {
    opacity: .5;
    cursor: not-allowed;
  }

  .mapbox-gl-draw_ctrl-draw-btn--highlighted {
    background-color: #008fc5 !important;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'%3E%3Cg fill='%23fff' transform='translate(0 -1032.362)'%3E%3Cpath d='m 5,1039.3622 0,6 2,2 6,0 2,-2 0,-6 -2,-2 -6,0 z m 3,0 4,0 1,1 0,4 -1,1 -4,0 -1,-1 0,-4 z'/%3E%3Ccircle cx='6' cy='1046.3622' r='2'/%3E%3Ccircle cx='14' cy='1046.3622' r='2'/%3E%3Ccircle cx='6' cy='1038.3622' r='2'/%3E%3Ccircle cx='14' cy='1038.3622' r='2'/%3E%3C/g%3E%3C/svg%3E") !important;
  }
</style>
