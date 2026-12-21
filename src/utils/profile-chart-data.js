// Soil layers from the profile service in the order of the chart, top to bottom.
const PROFILE_KEYS = [
  'ahn_f250',
  'top_sdl1_m_gt',
  'bot_sdl1_m_gt',
  'top_sdl2_m_gt',
  'bot_sdl2_m_gt',
  'top_sdl3_m_gt',
  'bot_sdl3_m_gt',
  'top_sdl4_m',
  'bot_sdl4_m',
  'top_sdl5_m',
  'bot_sdl5_m',
  'top_sdl6_m',
  'bot_sdl6_m',
  'top_geohydrologische_basis',
]

function sortProfile (profile) {
  const ordered = Object.fromEntries(PROFILE_KEYS.map(key => [key, null]))
  return { ...ordered, ...profile }
}

// Chart series for the soil profile: aquifers and aquitards alternate, each an
// area between its top and bottom depth. Ported as is from the old map-chart-data.
export function profileChartData (profile) {
  const sortedProfile = sortProfile(profile)
  const keys = Object.keys(sortedProfile).map(key => key.slice(0, 8))
  const values = Object.values(sortedProfile)
  const slicedKeys = keys.slice(1, -1)
  const slicedValues = values.slice(1, -1)
  const layerPairs = []
  const gapPairs = []

  for (const [i] of values.entries()) {
    if (
      slicedKeys[2 * i]
      && slicedValues[2 * i]
      && slicedKeys[2 * i + 1]
      && slicedValues[2 * i + 1]
    ) {
      layerPairs.push({
        [slicedKeys[2 * i]]: slicedValues[2 * i],
        [slicedKeys[2 * i + 1]]: slicedValues[2 * i + 1],
        gap: false,
      })
    }
  }

  let gapIndex = 1
  for (const [index, key] of keys.entries()) {
    if (key.includes('bot_') || key.includes('ahn_')) {
      continue
    }
    gapPairs.push({
      ['top_gap' + gapIndex]: values[index - 1],
      ['bot_gap' + gapIndex]: values[index],
      gap: true,
    })
    gapIndex++
  }

  const combinedPairs = gapPairs
    .flatMap((pair, i) => [pair, layerPairs[i]])
    .filter(pair => pair !== undefined)

  return combinedPairs.map((pair, index) => {
    const layerIndex = Object.keys(pair)[0].slice(7, 8)
    const [top, bottom] = Object.values(pair)
    const nameSuffix = index % 2 === 0 ? 'aquifer' : 'aquitard'

    return {
      name: `Laag #${layerIndex}: ${nameSuffix}`,
      type: 'line',
      areaStyle: { origin: bottom },
      data: [top, top],
    }
  })
}
