import { describe, expect, it } from 'vitest'
import { buildWpsExecuteXml } from './wps-template'

describe('buildWpsExecuteXml', () => {
  it('builds a request with no inputs', () => {
    const xml = buildWpsExecuteXml({ identifier: 'brl_watercourses', inputs: [] })

    expect(xml).toContain('<ows:Identifier xmlns:ows="http://www.opengis.net/ows/1.1">brl_watercourses</ows:Identifier>')
    expect(xml).not.toContain('<wps:DataInputs>')
    expect(xml).toContain('<wps:RawDataOutput mimeType="application/json">')
  })

  it('sends a plain value as LiteralData, unquoted', () => {
    const xml = buildWpsExecuteXml({
      identifier: 'brl_watercourses',
      inputs: [{ id: 'buffer_dist', value: '100' }],
    })

    expect(xml).toContain('<ows:Identifier xmlns:ows="http://www.opengis.net/ows/1.1">buffer_dist</ows:Identifier>')
    expect(xml).toContain('<wps:LiteralData>100</wps:LiteralData>')
  })

  it('sends an object value as ComplexData, JSON-encoded, with its mime type', () => {
    const polygon = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [] } }
    const xml = buildWpsExecuteXml({
      identifier: 'brl_wps_digit',
      inputs: [{ id: 'json_inputs', type: 'ComplexData', value: polygon, mimeType: 'application/json' }],
    })

    expect(xml).toContain(`<wps:ComplexData mimeType="application/json">${JSON.stringify(polygon)}</wps:ComplexData>`)
  })

  it('sends an object value as LiteralData, JSON-encoded, when no type is given', () => {
    const polygon = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [] } }
    const xml = buildWpsExecuteXml({
      identifier: 'brl_wps_digit',
      inputs: [{ id: 'json_inputs', value: polygon }],
    })

    expect(xml).toContain(`<wps:LiteralData>${JSON.stringify(polygon)}</wps:LiteralData>`)
  })

  it('uses the id as the title when no title is given', () => {
    const xml = buildWpsExecuteXml({
      identifier: 'brl_wps_watersystem',
      inputs: [{ id: 'configuration', title: 'setup for the modelling process', value: 'x' }],
    })

    expect(xml).toContain('<ows:Title xmlns:ows="http://www.opengis.net/ows/1.1">setup for the modelling process</ows:Title>')
  })

  it('uses the given output identifier and mime type', () => {
    const xml = buildWpsExecuteXml({
      identifier: 'brl_watercourses',
      outputIdentifier: 'output_json',
      mimeType: 'application/json',
    })

    expect(xml).toContain('<wps:RawDataOutput mimeType="application/json">')
    expect(xml).toContain('<ows:Identifier xmlns:ows="http://www.opengis.net/ows/1.1">output_json</ows:Identifier>')
  })

  it('joins multiple inputs inside one DataInputs element', () => {
    const xml = buildWpsExecuteXml({
      identifier: 'brl_watercourses',
      inputs: [
        { id: 'geojson_area', value: { type: 'Polygon', coordinates: [] } },
        { id: 'buffer_dist', value: '100' },
      ],
    })

    const dataInputsMatch = xml.match(/<wps:DataInputs>([\s\S]*)<\/wps:DataInputs>/)
    expect(dataInputsMatch).not.toBeNull()
    const [, dataInputsContent] = dataInputsMatch
    expect(dataInputsContent).toContain('geojson_area')
    expect(dataInputsContent).toContain('buffer_dist')
  })
})
