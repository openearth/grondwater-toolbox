const geoserverBaseUrl = import.meta.env.VITE_GEOSERVER_BASE_URL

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

export const waterwaysReferenceLayer = {
  id: 'waterways-reference',
  tiles: [wmsTileUrl('vaarwegvakken:bnd_l2_d_ln')],
}
