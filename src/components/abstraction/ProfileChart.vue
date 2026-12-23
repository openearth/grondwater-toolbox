<template>
  <div class="profile-chart">
    <div v-if="isLoading" class="profile-chart__loader">
      <v-progress-circular color="primary" indeterminate :size="50" />
    </div>

    <template v-else>
      <v-alert
        class="py-1 text-body-medium"
        density="compact"
        type="info"
        variant="outlined"
      >
        Vanwege de schaal van de y-as, worden dunne lagen (bijna) niet zichtbaar en
        om informatie over een laag te zien, moet je de muis over de 'bolletjes' bewegen.
      </v-alert>

      <v-chart :init-options="initOptions" :option="option" />
    </template>
  </div>
</template>

<script setup>
  import { LineChart } from 'echarts/charts'
  import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
  import { use } from 'echarts/core'
  import { CanvasRenderer } from 'echarts/renderers'
  import VChart from 'vue-echarts'

  use([CanvasRenderer, GridComponent, LineChart, LegendComponent, TooltipComponent])

  // The old app showed a spinner for one second before drawing the chart.
  const LOADER_DURATION = 1000
  const PALETTE_AQUIFER = ['#FFFF8A', '#FFFF5C', '#FFFF2E', '#FFFF00', '#D1D100', '#A3A300', '#757500']
  const PALETTE_AQUITARD = ['#8AFF8A', '#5CFF5C', '#2EFF2E', '#00FF00', '#00D100', '#00A300', '#007500']

  const profileStore = useProfileStore()

  const isLoading = ref(true)
  const initOptions = { height: '600px', width: '532px' }

  const timer = setTimeout(() => {
    isLoading.value = false
  }, LOADER_DURATION)
  onBeforeUnmount(() => clearTimeout(timer))

  function tooltipFormatter ({ componentIndex, seriesName }) {
    const item = profileStore.chartData[componentIndex]
    const top = Math.floor(item.data[0])
    const bottom = Math.floor(item.areaStyle.origin)
    const layerHeight = Math.floor(Math.abs(top - bottom))

    return `
      <strong>${seriesName}</strong><br />
      <span>Van: ${top}m</span><br />
      <span>Tot: ${bottom}m</span><br />
      Hoogte: ± ${layerHeight}m<br />
    `
  }

  const series = computed(() => {
    let aquiferIndex = 0
    let aquitardIndex = 0
    return profileStore.chartData.map((item, index) => {
      const color = index % 2 === 0 ? PALETTE_AQUIFER[aquiferIndex++] : PALETTE_AQUITARD[aquitardIndex++]
      return {
        ...item,
        color,
        lineStyle: { color },
        areaStyle: { ...item.areaStyle, color, opacity: 0.5 },
        symbolSize: 7,
        symbol: 'circle',
      }
    })
  })

  const option = computed(() => ({
    tooltip: {
      borderColor: '#bbb',
      show: true,
      formatter: tooltipFormatter,
    },
    legend: {
      orient: 'vertical',
      icon: 'rect',
      itemStyle: {
        borderWidth: 20,
        borderType: 'solid',
      },
      top: '10px',
      right: '10px',
      itemGap: 8,
      itemWidth: 13,
      itemHeight: 13,
    },
    grid: {
      top: '10px',
      right: '150px',
      bottom: '10px',
      left: '10px',
      containLabel: true,
      backgroundColor: '#fff',
    },
    // No labels on the x-axis.
    xAxis: { type: 'category', data: ['', ''] },
    yAxis: {
      type: 'value',
      name: 'Diepte (m)',
      maxInterval: 20,
      axisLabel: { formatter: '{value}m' },
    },
    series: series.value,
  }))
</script>

<style>
  .profile-chart__loader {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 400px;
  }
</style>
