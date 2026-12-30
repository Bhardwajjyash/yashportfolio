'use client'
import { useRef, useState } from 'react'
import { Arrow } from './Marks'

export default function Preview({ url, name }) {
  const dialog = useRef()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        className="pill js-only"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true)
          dialog.current.showModal()
        }}
      >
        Expand <Arrow />
      </button>
      <dialog
        className="preview"
        ref={dialog}
        aria-label={name + ' live preview'}
        onClose={() => setOpen(false)}
      >
        <div className="between">
          <a target="_blank" href={url} rel="noreferrer">
            Open {name} separately <Arrow />
          </a>
          <button onClick={() => dialog.current.close()}>Close ×</button>
        </div>
        {open && (
          <iframe
            loading="lazy"
            title={name + ' app'}
            src={url}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
            referrerPolicy="no-referrer"
          />
        )}
      </dialog>
    </>
  )
}
