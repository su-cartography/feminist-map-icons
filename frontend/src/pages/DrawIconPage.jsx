import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth'
import IconDrawCanvas from '../components/IconDrawCanvas'
import IconUploadForm from '../components/IconUploadForm'
import PageHero from '../components/PageHero'

export default function DrawIconPage() {
  const { token, me, meStatus } = useAuth()
  const [drawn, setDrawn] = useState(null)

  if (!token) return <Navigate to="/sign-in" replace />

  if (meStatus === 'ready' && me && !me.is_contributor) {
    return <Navigate to="/contribute" replace />
  }

  return (
    <section className="draw-page">
      <PageHero
        eyebrow="Contributor studio"
        title="Draw an icon"
        lead={
          drawn
            ? 'Your drawing is ready. Add metadata and submit it for review.'
            : 'Sketch a map icon on the canvas, then continue to add metadata and submit.'
        }
      />

      <div className="wrap draw-page__body">
        {meStatus === 'loading' && (
          <p className="access-status">Checking your account…</p>
        )}

        {meStatus === 'ready' && me?.is_contributor && !drawn && (
          <IconDrawCanvas onReady={setDrawn} />
        )}

        {meStatus === 'ready' && me?.is_contributor && drawn && (
          <>
            <button
              type="button"
              className="btn draw-page__back"
              onClick={() => setDrawn(null)}
            >
              ← Edit drawing
            </button>
            <IconUploadForm
              token={token}
              username={me.username}
              initialPngFile={drawn.pngFile}
              initialSvgFile={drawn.svgFile}
              sourceLabel="drawn"
            />
          </>
        )}

        <p>
          <Link to="/contribute">← Back to contribute</Link>
        </p>
      </div>
    </section>
  )
}
