// The same flight path tightens into a ribbon, a wave and a fan of grid lines.
function route(slug, i) {
  if (slug === 'rowtwine')
    return (
      'M-50 ' +
      (640 - i * 8) +
      ' C270 ' +
      (580 - i * 13) +
      ' 350 ' +
      (830 - i * 9) +
      ' 572 ' +
      (446 - i * 2) +
      ' S858 ' +
      (-180 + i * 13) +
      ' 1120 ' +
      (100 + i * 12)
    )
  if (slug === 'bhejafry')
    return (
      'M-60 ' +
      (108 + i * 10) +
      ' Q220 ' +
      (-100 + i * 8) +
      ' 520 ' +
      (350 + i * 6) +
      ' T1120 ' +
      (-170 + i * 14)
    )
  return 'M' + (120 - i * 18) + ' 800 L' + (680 - i * 11) + ' 166 L' + (1220 - i * 8) + ' -40'
}
export default function Contours({ slug }) {
  return (
    <svg
      className="print"
      viewBox="0 0 1000 700"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      {Array.from({ length: 56 }, (_, i) => (
        <path key={i} d={route(slug, i)} stroke="currentColor" strokeWidth={i % 6 === 0 ? 1.7 : 0.82} />
      ))}
    </svg>
  )
}
