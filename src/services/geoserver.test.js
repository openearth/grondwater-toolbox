import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.stubEnv('VITE_GEOSERVER_BASE_URL', 'https://geoserver.example/geoserver')

const axiosMock = vi.hoisted(() => ({ get: vi.fn() }))
vi.mock('axios', () => ({ default: axiosMock }))

const {
  geoServerUrl,
  legendUrl,
  getFeatureInfo,
  coverageUrl,
  getCoverage,
  wmsTileUrl,
  waterwaysReferenceLayer,
} = await import('./geoserver.js')

describe('geoServerUrl', () => {
  it('returns undefined when there is no request', () => {
    expect(geoServerUrl({ url: 'https://x', service: 'WMS' })).toBeUndefined()
  })

  it('encodes params and defaults width/height to 256', () => {
    const url = geoServerUrl({ url: 'https://x', service: 'WMS', request: 'GetMap', layers: 'a b' })

    expect(url).toBe('https://x?service=WMS&request=GetMap&width=256&height=256&layers=a+b')
  })

  it('leaves width and height out when they are 0', () => {
    const url = geoServerUrl({ url: 'https://x', service: 'WCS', request: 'GetCoverage', width: 0, height: 0 })

    expect(url).not.toContain('width=')
    expect(url).not.toContain('height=')
  })

  it('omits params that are null or undefined', () => {
    const url = geoServerUrl({ url: 'https://x', service: 'WMS', request: 'GetMap', bbox: null, layer: undefined, crs: 'EPSG:4326' })

    expect(url).not.toContain('bbox=')
    expect(url).not.toContain('layer=')
    expect(url).toContain('crs=EPSG%3A4326')
  })

  it('adds params as-is, unencoded, when encode is false', () => {
    const url = geoServerUrl({ url: 'https://x', service: 'WPS', request: 'Execute', encode: false, DataInputs: 'a={"b":1}' })

    expect(url).toBe('https://x?service=WPS&request=Execute&width=256&height=256&DataInputs=a={"b":1}')
  })
})

describe('legendUrl', () => {
  it('builds a GetLegendGraphic request for the given layer', () => {
    const url = legendUrl({ layer: 'brl:result', url: 'https://x/ows' })

    expect(url).toBe('https://x/ows?service=WMS&request=GetLegendGraphic&width=40&height=40&format=image%2Fpng&layer=brl%3Aresult')
  })
})

describe('coverageUrl', () => {
  it('builds an unencoded GetCoverage request against the geoserver base url', () => {
    const url = coverageUrl('brl:result_layer')

    expect(url).toBe('https://geoserver.example/geoserver/ows?service=WCS&request=GetCoverage&width=256&height=256&version=2.0.1&coverageId=brl:result_layer&format=image/tiff')
  })
})

describe('wmsTileUrl', () => {
  it('builds a tile template url with a mapbox bbox placeholder', () => {
    const url = wmsTileUrl('brl:result', 'style-a')

    expect(url.startsWith('https://geoserver.example/geoserver/wms?')).toBe(true)
    expect(url).toContain('layers=brl%3Aresult')
    expect(url).toContain('styles=style-a')
    expect(url.endsWith('&bbox={bbox-epsg-3857}')).toBe(true)
  })

  it('defaults to an empty style', () => {
    const url = wmsTileUrl('brl:result')

    expect(url).toContain('styles=&')
  })
})

describe('waterwaysReferenceLayer', () => {
  it('points at the shared waterways layer tiles', () => {
    expect(waterwaysReferenceLayer.id).toBe('waterways-reference')
    expect(waterwaysReferenceLayer.tiles).toEqual([wmsTileUrl('vaarwegvakken:bnd_l2_d_ln')])
  })
})

describe('getFeatureInfo', () => {
  beforeEach(() => {
    axiosMock.get.mockReset()
  })

  it('uses the map bounds as the bbox when given', () => {
    axiosMock.get.mockResolvedValue({ data: { features: [{ properties: { GRAY_INDEX: 12.5 } }] } })

    return getFeatureInfo({
      bounds: { _sw: { lng: 5, lat: 52 }, _ne: { lng: 6, lat: 53 } },
      x: 20, y: 30, width: 400, height: 300, layer: 'brl:result',
    }).then(value => {
      expect(value).toBe(12.5)
      const [url] = axiosMock.get.mock.calls[0]
      expect(url).toContain('bbox=5%2C52%2C6%2C53')
      expect(url).toContain('width=400')
      expect(url).toContain('x=20')
    })
  })

  it('builds a small bbox around a clicked point when there are no bounds', async () => {
    axiosMock.get.mockResolvedValue({ data: { features: [{ properties: { GRAY_INDEX: 7 } }] } })

    const value = await getFeatureInfo({ lng: 5, lat: 52, layer: 'brl:result' })

    expect(value).toBe(7)
    const [url] = axiosMock.get.mock.calls[0]
    expect(url).toContain('bbox=4.999%2C51.999%2C5.001%2C52.001')
    expect(url).toContain('width=101')
    expect(url).toContain('x=50')
  })
})

describe('getCoverage', () => {
  it('requests the coverage url as an array buffer', async () => {
    const buffer = new ArrayBuffer(4)
    axiosMock.get.mockResolvedValue({ data: buffer })

    const value = await getCoverage('brl:result_layer')

    expect(value).toBe(buffer)
    const [url, config] = axiosMock.get.mock.calls[0]
    expect(url).toBe(coverageUrl('brl:result_layer'))
    expect(config).toEqual({ responseType: 'arraybuffer' })
  })
})
