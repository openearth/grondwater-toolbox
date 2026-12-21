import { describe, expect, it } from 'vitest'
import {
  DEFAULT_RESOLUTION,
  estimateDrainageCells,
  estimatePointCells,
  estimatePolygonCells,
} from './calculation-estimate.js'

function squareSelection (id, [lng, lat], size) {
  return {
    id,
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [lng, lat],
        [lng + size, lat],
        [lng + size, lat + size],
        [lng, lat + size],
        [lng, lat],
      ]],
    },
  }
}

describe('estimatePointCells', () => {
  it('returns the squared ratio of area to resolution', () => {
    expect(estimatePointCells(1000, 250)).toBe(16)
  })

  it.each([
    ['area is 0', 0, 250],
    ['area is negative', -1000, 250],
    ['area is not numeric', 'abc', 250],
    ['resolution is 0', 1000, 0],
    ['resolution is negative', 1000, -250],
  ])('returns null when %s', (_label, area, resolution) => {
    expect(estimatePointCells(area, resolution)).toBeNull()
  })
})

describe('estimatePolygonCells', () => {
  it('returns null when there are no selections', () => {
    expect(estimatePolygonCells([], [], DEFAULT_RESOLUTION)).toBeNull()
  })

  it('returns null when selections and buffers do not match in length', () => {
    const selection = squareSelection('a', [5, 52], 0.01)
    expect(estimatePolygonCells([selection], [50, 50], DEFAULT_RESOLUTION)).toBeNull()
  })

  it('returns null for an invalid resolution', () => {
    const selection = squareSelection('a', [5, 52], 0.01)
    expect(estimatePolygonCells([selection], [50], 0)).toBeNull()
  })

  it('returns null for an invalid buffer', () => {
    const selection = squareSelection('a', [5, 52], 0.01)
    expect(estimatePolygonCells([selection], [0], DEFAULT_RESOLUTION)).toBeNull()
  })

  it('returns null when a selection has no geometry coordinates', () => {
    const selection = { id: 'a', type: 'Feature', geometry: { type: 'Polygon', coordinates: [] } }
    expect(estimatePolygonCells([selection], [50], DEFAULT_RESOLUTION)).toBeNull()
  })

  it('returns null when the bounding box is outside valid WGS84 ranges', () => {
    const selection = squareSelection('a', [179.999, 52], 0.01)
    expect(estimatePolygonCells([selection], [50], DEFAULT_RESOLUTION)).toBeNull()
  })

  it('estimates the number of cells for a known selection, buffer and resolution', () => {
    const selection = squareSelection('a', [5, 52], 0.01)
    expect(estimatePolygonCells([selection], [50], 250)).toBe(20)
  })

  it('combines several selections into one bounding box', () => {
    const near = squareSelection('a', [5, 52], 0.01)
    const far = squareSelection('b', [5.5, 52.5], 0.01)
    const combined = estimatePolygonCells([near, far], [50, 50], 250)
    const alone = estimatePolygonCells([near], [50], 250)
    expect(combined).toBeGreaterThan(alone)
  })
})

describe('estimateDrainageCells', () => {
  it('returns null when a selection has no matching configuration', () => {
    const selection = squareSelection('a', [5, 52], 0.01)
    expect(estimateDrainageCells([selection], [])).toBeNull()
  })

  it('returns null when a configuration has an invalid resolution', () => {
    const selection = squareSelection('a', [5, 52], 0.01)
    const configurations = [{ selection: 'a', data: { outres: 0, buffer: 50 } }]
    expect(estimateDrainageCells([selection], configurations)).toBeNull()
  })

  it('estimates cells using the smallest resolution among the matched configurations', () => {
    const first = squareSelection('a', [5, 52], 0.01)
    const configurations = [{ selection: 'a', data: { outres: 250, buffer: 50 } }]
    expect(estimateDrainageCells([first], configurations)).toBe(20)
  })
})
