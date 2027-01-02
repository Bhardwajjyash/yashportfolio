// A single-line miniature of the project, drawn as the title receives focus.
const sketches = {
  'yash-album': [
    'M34 24l-15-5L6 71l28 6 M86 24l14-5 14 52-28 6',
    'M32 9h56v71H32ZM38 15h44v49H38Z',
    'M38 55l16-17 10 12 8-7 10 10 M72 27a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
  ],
  'foggy-vehicle-detection': [
    'M9 25V10h18 M93 10h18v15 M9 63v15h18 M93 78h18V63',
    'M28 58v-8l6-9 8-16h36l8 16 6 9v8H28ZM35 41h50 M33 58v8h10v-8 M77 58v8h10v-8',
    'M34 48l13 3 M86 48l-13 3 M56 52h8',
  ],
  'plant-disease-cnn': [
    'M26 80Q53 54 82 24 M37 66Q21 22 94 8Q97 74 37 66Z',
    'M52 56l12 1 M49 59L48 44 M62 44l14-1 M60 46l-1-14',
    'M20 30V12h17 M82 76h18V58',
  ],
  produtrix: ['M20 20h80v55H20Z M20 34h80 M36 10v17 M84 10v17', 'M33 63l14-13 12 6 22-16 M72 40h9v10'],
}

export default function ArchiveSketch({ slug }) {
  const paths = sketches[slug]
  if (!paths) return null
  return (
    <svg
      className="sketch"
      aria-hidden="true"
      viewBox="0 0 120 88"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {paths.map((d, i) => (
        <path key={d} d={d} pathLength="1" style={{ '--line': i }} />
      ))}
    </svg>
  )
}
