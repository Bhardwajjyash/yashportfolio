// Earth-fixed coordinates matching the UV layout of Three's sphere.
const rad = Math.PI / 180
export const hisar = { latitude: 29.1492, longitude: 75.7217 }

export function normal(lat, lon) {
  const r = Math.cos(lat * rad)
  return [r * Math.cos(lon * rad), Math.sin(lat * rad), -r * Math.sin(lon * rad)]
}

// NOAA fractional-year approximation. The subsolar meridian moves west with UTC.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
export function sunlight(now) {
  const year = new Date(now).getUTCFullYear()
  const jan = Date.UTC(year, 0, 1)
  const g = (2 * Math.PI * (now - jan - 43200000)) / (Date.UTC(year + 1, 0, 1) - jan)
  const { cos, sin } = Math
  const equation =
    229.18 *
    (0.000075 + 0.001868 * cos(g) - 0.032077 * sin(g) - 0.014615 * cos(2 * g) - 0.040849 * sin(2 * g))
  const declination =
    0.006918 -
    0.399912 * cos(g) +
    0.070257 * sin(g) -
    0.006758 * cos(2 * g) +
    0.000907 * sin(2 * g) -
    0.002697 * cos(3 * g) +
    0.00148 * sin(3 * g)
  const longitude = 180 - ((now % 86400000) / 60000 + equation) / 4
  const sun = normal(declination / rad, longitude)
  const place = normal(hisar.latitude, hisar.longitude)
  const elevation = Math.asin(place.reduce((a, x, i) => a + x * sun[i], 0)) / rad
  return { sun, elevation }
}
