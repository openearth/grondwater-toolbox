// Water systems, measures and allowed ranges of the BRL tool, with the texts of the old app.

export const calculationLayers = [1, 2]

// Water system key, its label and the prefix of its values in the calculation request.
export const levels = {
  main: { label: 'Hoofd', prefix: 'h' },
  primary: { label: 'Primair', prefix: 'p' },
  secondary: { label: 'Secundair', prefix: 's' },
  tertiary: { label: 'Tertiair', prefix: 't' },
}

export const measures = [
  { title: 'Rivierbodem (unit m)', value: 'rbotDiff' },
  { title: 'Weerstand (unit d)', value: 'resisDiff' },
  { title: 'Waterpeil (unit m)', value: 'stageDiff' },
]

// Kept exactly as in the old app, including the swapped stageDiff/rbotDiff texts (see the migration log).
export const measureInfo = {
  main: {
    stageDiff: {
      tooltip: 'Verandering in bodemhoogte van het hoofd watersysteem. Mogelijk range: (-5 m , 5 m)',
      range: [-5, 5],
    },
    resisDiff: {
      tooltip: 'Verandering in weerstand van het hoofd watersysteem. Mogelijk range: (-100 d , 100 d). NB, verandering in weerstand wordt omgerekend naar conductance met het totale celoppervlakte.',
      range: [-100, 100],
    },
    rbotDiff: {
      tooltip: 'Verandering in waterhoogte van het hoofd watersysteem. Mogelijk range: (-5 m , 5 m)',
      range: [-5, 5],
    },
  },
  primary: {
    stageDiff: {
      tooltip: 'Verandering in bodemhoogte van het primaire watersysteem. Mogelijk range: (-1 m , 1 m)',
      range: [-1, 1],
    },
    resisDiff: {
      tooltip: 'Verandering in weerstand van het primaire watersysteem. Mogelijk range: (-10 d , 10 d). NB, verandering in weerstand wordt omgerekend naar conductance met het totale celoppervlakte.',
      range: [-10, 10],
    },
    rbotDiff: {
      tooltip: 'Verandering in waterhoogte van het primaire watersysteem. Mogelijk range: (-1 m , 1 m)',
      range: [-1, 1],
    },
  },
  secondary: {
    stageDiff: {
      tooltip: 'Verandering in bodemhoogte van het secundaire watersysteem. Mogelijk range: (-1 m , 1 m)',
      range: [-1, 1],
    },
    resisDiff: {
      tooltip: 'Verandering in weerstand van het secundaire watersysteem. Mogelijk range: (-1 d , 1 d). NB, verandering in weerstand wordt omgerekend naar conductance met het totale celoppervlakte.',
      range: [-1, 1],
    },
    rbotDiff: {
      tooltip: 'Verandering in waterhoogte van het secundaire watersysteem. Mogelijk range: (-1 m , 1 m)',
      range: [-1, 1],
    },
  },
  tertiary: {
    stageDiff: {
      tooltip: 'Verandering in bodemhoogte van het tertiaire watersysteem. Mogelijk range: (-0.5 m , 0.5 m)',
      range: [-0.5, 0.5],
    },
    resisDiff: {
      tooltip: 'Verandering in weerstand van het tertiare watersysteem. Mogelijk range: (-1 d , 1 d). NB, verandering in weerstand wordt omgerekend naar conductance met het totale celoppervlakte.',
      range: [-1, 1],
    },
    rbotDiff: {
      tooltip: 'Verandering in waterhoogte van het tertiare watersysteem. Mogelijk range: (-0.5 m , 0.5 m)',
      range: [-0.5, 0.5],
    },
  },
}

// Layers of the "Watersystemen" box on the map.
export const waterSystemLayers = [
  { label: 'Hoofd', layer: 'basisdata:ligging_hoofd_watersysteem' },
  { label: 'Primair', layer: 'basisdata:ligging_primair_watersysteem' },
  { label: 'Secundair', layer: 'basisdata:ligging_secundair_watersysteem' },
  { label: 'Tertiair', layer: 'basisdata:ligging_tertiair_watersysteem' },
]
