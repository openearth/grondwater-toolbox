// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.stubEnv('VITE_WPS', 'https://wps.example/profile')
vi.stubEnv('VITE_WPS_TEST', 'https://wps.example/test')

const axiosMock = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }))
vi.mock('axios', () => ({ default: axiosMock }))

const {
  getProfileData,
  getAbstractionData,
  getDrainageData,
  getSystemData,
  getDigData,
  getWatercourses,
} = await import('./wps.js')

function wpsComplexDataXml (value) {
  return `<?xml version="1.0"?><wps:ExecuteResponse xmlns:wps="http://www.opengis.net/wps/1.0.0">`
    + `<wps:ComplexData>${JSON.stringify(value)}</wps:ComplexData></wps:ExecuteResponse>`
}

describe('getProfileData (GET, VITE_WPS)', () => {
  beforeEach(() => {
    axiosMock.get.mockReset()
  })

  it('requests brl_wps_modelprofile on the VITE_WPS address with the point as GeoJSON', async () => {
    const profile = { layers: [{ depth: 1 }] }
    axiosMock.get.mockResolvedValue({ data: wpsComplexDataXml(JSON.stringify(profile)) })

    const result = await getProfileData({ lng: 5.29, lat: 52.13, width: 300, height: 150 })

    expect(axiosMock.get).toHaveBeenCalledTimes(1)
    const [requestUrl] = axiosMock.get.mock.calls[0]
    expect(requestUrl.startsWith('https://wps.example/profile?')).toBe(true)
    expect(requestUrl).toContain('identifier=brl_wps_modelprofile')
    expect(requestUrl).toContain('width=300')
    expect(requestUrl).toContain('height=150')
    expect(requestUrl).toContain('DataInputs=geojson_point=')
    expect(requestUrl).toContain('"coordinates":[5.29,52.13]')
    expect(result).toEqual(profile)
  })

  it('throws the server message when the profile answer has an errMsg', async () => {
    axiosMock.get.mockResolvedValue({ data: wpsComplexDataXml(JSON.stringify('boom')) })
    // errMsg is read off the parsed value before the inner JSON.parse; simulate that shape instead:
    axiosMock.get.mockResolvedValue({ data: wpsComplexDataXml({ errMsg: 'no data at this point' }) })

    await expect(getProfileData({ lng: 1, lat: 2 })).rejects.toThrow('no data at this point')
  })
})

describe('getAbstractionData (GET, VITE_WPS_TEST)', () => {
  beforeEach(() => {
    axiosMock.get.mockReset()
  })

  it('requests brl_wps_abstraction on the test address with the point and properties', async () => {
    axiosMock.get.mockResolvedValue({ data: wpsComplexDataXml({ ok: true }) })

    const result = await getAbstractionData({
      area: 5000, coordinates: [5.8, 52.2], layer: '1', outres: 250, abstraction: 500,
    })

    const [requestUrl] = axiosMock.get.mock.calls[0]
    expect(requestUrl.startsWith('https://wps.example/test?')).toBe(true)
    expect(requestUrl).toContain('identifier=brl_wps_abstraction')
    expect(result).toEqual({ ok: true })
  })

  it('returns null when the server sends no value', async () => {
    axiosMock.get.mockResolvedValue({ data: wpsComplexDataXml(null) })

    const result = await getAbstractionData({
      area: 5000, coordinates: [5.8, 52.2], layer: '1', outres: 250, abstraction: 500,
    })

    expect(result).toBeNull()
  })
})

describe('getDrainageData (GET, VITE_WPS_TEST)', () => {
  beforeEach(() => {
    axiosMock.get.mockReset()
  })

  it('requests brl_wps_drainage with width and height left out', async () => {
    axiosMock.get.mockResolvedValue({ data: wpsComplexDataXml({ total: 0 }) })

    await getDrainageData({
      name: 'Selectie #1',
      features: [{ properties: { outres: 250 }, geometry: { type: 'Polygon', coordinates: [] } }],
    })

    const [requestUrl] = axiosMock.get.mock.calls[0]
    expect(requestUrl).toContain('identifier=brl_wps_drainage')
    expect(requestUrl).not.toContain('width=')
    expect(requestUrl).not.toContain('height=')
  })
})

describe('getSystemData (POST, VITE_WPS_TEST)', () => {
  beforeEach(() => {
    axiosMock.post.mockReset()
  })

  it('sends brl_wps_watersystem as XML and returns the parsed JSON response', async () => {
    axiosMock.post.mockResolvedValue({ data: { systems: ['Hoofd'] } })

    const result = await getSystemData([{ id: 'a', geometry: { type: 'Polygon', coordinates: [] } }])

    expect(axiosMock.post).toHaveBeenCalledTimes(1)
    const [url, xml] = axiosMock.post.mock.calls[0]
    expect(url).toBe('https://wps.example/test')
    expect(xml).toContain('brl_wps_watersystem')
    expect(result).toEqual({ systems: ['Hoofd'] })
  })

  it('throws the server message when the response has an errMsg', async () => {
    axiosMock.post.mockResolvedValue({ data: { errMsg: 'bad input' } })

    await expect(getSystemData([])).rejects.toThrow('bad input')
  })
})

describe('getDigData and getWatercourses (POST, VITE_WPS_TEST)', () => {
  beforeEach(() => {
    axiosMock.post.mockReset()
  })

  it('getDigData sends brl_wps_digit with the feature collection as json_inputs', async () => {
    axiosMock.post.mockResolvedValue({ data: { layers: [] } })
    const featureCollection = { type: 'FeatureCollection', features: [] }

    await getDigData(featureCollection)

    const [, xml] = axiosMock.post.mock.calls[0]
    expect(xml).toContain('brl_wps_digit')
    expect(xml).toContain('json_inputs')
  })

  it('getWatercourses sends brl_watercourses with the polygon and buffer distance', async () => {
    axiosMock.post.mockResolvedValue({ data: { watersCollection: {}, watersIdentifier: [] } })

    await getWatercourses({ polygon: { type: 'Feature' }, bufferDist: '100' })

    const [, xml] = axiosMock.post.mock.calls[0]
    expect(xml).toContain('brl_watercourses')
    expect(xml).toContain('geojson_area')
    expect(xml).toContain('buffer_dist')
  })
})
