export const markPath =
  'M1 3h9l8 12 8-12h10L22 23v12h-8V23ZM38 3h13q13 0 13 9 0 5-5 7 6 1 6 7 0 9-13 9H26V22L38 3Zm4 7-4 6h13q5 0 5-3t-5-3Zm-8 12v6h18q5 0 5-3t-5-3Z'
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 66 38" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={markPath} />
    </svg>
  )
}
export function Arrow({ dir = 'up-right' }) {
  return (
    <svg
      className={'arrow ' + dir}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M4 12h16M12 4l8 8-8 8" />
    </svg>
  )
}
export function Resume({ children = 'Resume', className = '' }) {
  return (
    <a href="/resume.pdf" download="Yash-Bhardwaj-Resume.pdf" className={className}>
      {children}
      <Arrow dir="down" />
    </a>
  )
}
export function Chapter({ index, children }) {
  return (
    <div className="chapter mono">
      <span>{index}</span>
      {children}
    </div>
  )
}
export function Star() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="star">
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          d="M50 1v98"
          stroke="currentColor"
          strokeWidth="10"
          transform={'rotate(' + i * 30 + ' 50 50)'}
        />
      ))}
    </svg>
  )
}
