import geoserverUrl from './geoserver-url';
import layers from './mapbox/layers';

export const generateWmsLayer = ({ url, id, layer, style='', paint={} }) => {
  const tile = geoserverUrl({
    url,
    service: 'WMS',
    request: 'GetMap',
    layers: layer,
    style,
    srs: 'EPSG:3857',
    transparent: true,
    bbox: '{bbox-epsg-3857}',
    format: 'image/png',
    encode: false,
  });
  
  return layers.wms({
    id,
    tiles: [ tile ],
    tileSize: 256,
    paint,
  });
};

export const waterwaysReferenceLayer = generateWmsLayer({
  url: `${ process.env.VUE_APP_GEOSERVER_BASE_URL }/wms`,
  id: 'waterways-reference',
  layer: 'vaarwegvakken:bnd_l2_d_ln',
});
