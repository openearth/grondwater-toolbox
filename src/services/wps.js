import axios from 'axios'
import { geoServerUrl } from './geoserver'
import { buildWpsExecuteXml } from './wps-template'

// The soil profile uses VITE_WPS; all calculations use VITE_WPS_TEST, as in the old app.
const wpsUrl = import.meta.env.VITE_WPS
const wpsTestUrl = import.meta.env.VITE_WPS_TEST

const crs84 = {
  type: 'name',
  properties: { name: 'urn:ogc:def:crs:OGC:1.3:CRS84' },
}

export async function executeWps ({
  identifier,
  inputs = [],
  outputIdentifier = 'output_json',
  mimeType = 'application/json',
}) {
  const xml = buildWpsExecuteXml({ identifier, inputs, outputIdentifier, mimeType })
  const { data } = await axios.post(wpsTestUrl, xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Accept': 'application/json',
    },
  })
  return typeof data === 'object' ? data : JSON.parse(data)
}

// Execute as a GET request; the answer is JSON inside the wps:ComplexData element.
async function executeWpsGet ({ url, identifier, dataInputs, ...rest }) {
  const requestUrl = geoServerUrl({
    url,
    request: 'Execute',
    service: 'WPS',
    identifier,
    version: '1.0.0',
    encode: false,
    DataInputs: dataInputs,
    ...rest,
  })
  const { data } = await axios.get(requestUrl, { responseType: 'text' })
  const document = new DOMParser().parseFromString(data, 'text/xml')
  // querySelector cannot match the namespaced tag name wps:ComplexData.
  // eslint-disable-next-line unicorn/prefer-query-selector
  const [element] = document.getElementsByTagName('wps:ComplexData')
  return JSON.parse(element.firstChild.nodeValue)
}

function pointFeatureCollection (coordinates, properties) {
  return {
    type: 'FeatureCollection',
    name: 'point',
    crs: crs84,
    features: [
      {
        type: 'Feature',
        ...(properties && { properties }),
        geometry: { type: 'Point', coordinates },
      },
    ],
  }
}

export async function getProfileData ({ lng, lat, width, height }) {
  const value = await executeWpsGet({
    url: wpsUrl,
    identifier: 'brl_wps_modelprofile',
    dataInputs: 'geojson_point=' + JSON.stringify(pointFeatureCollection([lng, lat])),
    width,
    height,
  })
  if (value.errMsg) {
    throw new Error(value.errMsg)
  }
  // The service sends the profile as a JSON string inside the JSON answer.
  return value ? JSON.parse(value) : null
}

export async function getAbstractionData ({ area, coordinates, layer, outres, abstraction }) {
  const featureCollection = pointFeatureCollection(coordinates, { fid: 1, outres, layer, area, abstraction })
  const value = await executeWpsGet({
    url: wpsTestUrl,
    identifier: 'brl_wps_abstraction',
    dataInputs: 'geojson_point=' + JSON.stringify(featureCollection),
  })
  return value ?? null
}

export async function getDrainageData ({ name, features }) {
  const featureCollection = {
    type: 'FeatureCollection',
    name,
    crs: crs84,
    features: features.map(({ properties, geometry }) => ({ type: 'Feature', properties, geometry })),
  }
  const value = await executeWpsGet({
    url: wpsTestUrl,
    identifier: 'brl_wps_drainage',
    dataInputs: 'json_inputs=' + JSON.stringify(featureCollection),
    width: 0,
    height: 0,
  })
  return value ?? null
}

export async function getSystemData (selections) {
  const featureCollection = {
    type: 'FeatureCollection',
    name: 'test_watersystem',
    crs: crs84,
    features: selections.map(({ geometry, ...properties }) => ({ type: 'Feature', properties, geometry })),
  }
  const response = await executeWps({
    identifier: 'brl_wps_watersystem',
    inputs: [{
      id: 'configuration',
      title: 'setup for the modelling process',
      type: 'ComplexData',
      mimeType: 'application/json',
      value: featureCollection,
    }],
  })
  if (response.errMsg) {
    throw new Error(response.errMsg)
  }
  return response
}

export function getDigData (featureCollection) {
  return executeWps({
    identifier: 'brl_wps_digit',
    inputs: [{ id: 'json_inputs', value: featureCollection }],
  })
}

// Waterways inside a drawn BRL polygon; answers { watersCollection, watersIdentifier }.
export function getWatercourses ({ polygon, bufferDist }) {
  return executeWps({
    identifier: 'brl_watercourses',
    inputs: [
      { id: 'geojson_area', value: polygon },
      { id: 'buffer_dist', value: bufferDist },
    ],
  })
}
