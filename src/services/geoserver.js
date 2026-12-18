import axios from 'axios'

const geoserverBaseUrl = import.meta.env.VITE_GEOSERVER_BASE_URL

// Address for an OGC request (WMS, WCS, WPS). Like the old app, width and height
// default to 256 and are left out when 0. With `encode: false` the values are
// added as they are, which the WPS Execute requests with JSON inputs rely on.
export function geoServerUrl ({
  url,
  service,
  request,
  encode = true,
  width = 256,
  height = 256,
  ...rest
}) {
  if (!request) {
    return undefined
  }

  const entries = Object.entries({
    service,
    request,
    ...(width && { width }),
    ...(height && { height }),
    ...rest,
  }).filter(([, value]) => value !== undefined && value !== null)

  const params = encode
    ? new URLSearchParams(entries.map(([key, value]) => [key, String(value)])).toString()
    : entries.map(([key, value]) => `${key}=${value}`).join('&')

  return `${url}?${params}`
}

export function legendUrl ({ layer, url }) {
  return geoServerUrl({
    request: 'GetLegendGraphic',
    service: 'WMS',
    format: 'image/png',
    width: 40,
    height: 40,
    layer,
    url,
  })
}

// Value (GRAY_INDEX) of a result layer at a clicked point, or inside the map bounds.
export async function getFeatureInfo ({ bounds, lng, lat, x, y, width, height, layer }) {
  let bbox = null
  if (bounds) {
    bbox = [bounds._sw.lng, bounds._sw.lat, bounds._ne.lng, bounds._ne.lat].join(',')
  }
  if (lng && lat) {
    bbox = [lng - 0.001, lat - 0.001, lng + 0.001, lat + 0.001].join(',')
  }

  const url = geoServerUrl({
    url: `${geoserverBaseUrl}/ows`,
    request: 'GetFeatureInfo',
    service: 'WMS',
    version: '1.1.1',
    format: 'image/png',
    info_format: 'application/json',
    crs: 'EPSG:4326',
    transparent: 'true',
    feature_count: 1,
    layers: layer,
    query_layers: layer,
    width: bounds ? width : '101',
    height: bounds ? height : '101',
    x: bounds ? x : '50',
    y: bounds ? y : '50',
    bbox,
  })

  const { data } = await axios.get(url)
  return data.features[0].properties.GRAY_INDEX
}

// GeoTIFF of a result layer, for the "Lagen exporteren" download.
export function coverageUrl (layerId) {
  return geoServerUrl({
    url: `${geoserverBaseUrl}/ows`,
    service: 'WCS',
    version: '2.0.1',
    request: 'GetCoverage',
    coverageId: layerId,
    encode: false,
    format: 'image/tiff',
  })
}

export async function getCoverage (layerId) {
  const { data } = await axios.get(coverageUrl(layerId), { responseType: 'arraybuffer' })
  return data
}

// Tile address for a transparent WMS layer; Mapbox fills in the bounding box.
export function wmsTileUrl (layer, style = '') {
  const params = new URLSearchParams({
    service: 'WMS',
    request: 'GetMap',
    layers: layer,
    styles: style,
    srs: 'EPSG:3857',
    transparent: 'true',
    format: 'image/png',
    width: '256',
    height: '256',
  })
  return `${geoserverBaseUrl}/wms?${params}&bbox={bbox-epsg-3857}`
}

// Tile address for a result layer on the GeoServer address the calculation returned.
// Same parameters as the old generateWmsLayer.
export function resultTileUrl ({ url, layer }) {
  return geoServerUrl({
    url,
    service: 'WMS',
    request: 'GetMap',
    layers: layer,
    style: '',
    srs: 'EPSG:3857',
    transparent: true,
    bbox: '{bbox-epsg-3857}',
    format: 'image/png',
    encode: false,
  })
}

export const waterwaysReferenceLayer = {
  id: 'waterways-reference',
  tiles: [wmsTileUrl('vaarwegvakken:bnd_l2_d_ln')],
}

// Map layer of one water system ("Watersystemen" box of BRL), as in the old brl-map.
export function waterSystemLayer (layer) {
  return {
    id: `water-systems-${layer}`,
    tiles: [resultTileUrl({ url: `${geoserverBaseUrl}/basisdata/wms`, layer })],
  }
}
