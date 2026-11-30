import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth'
import IconUploadForm from '../components/IconUploadForm'
import PageHero from '../components/PageHero'
import { OWNER_EDITABLE } from '../utils/iconStatus'

function deleteErrorMessage(status, data) {
  if (typeof data?.detail === 'string') return data.detail
  if (status === 403) return 'You can no longer delete this icon.'
  if (status === 404) return 'This icon no longer exists.'
  return 'Could not delete this icon. Try again.'
}

export default function EditIconPage() {
  const { uniqueId } = useParams()
  const navigate = useNavigate()
  const { token, me } = useAuth()
  const [state, setState] = useState({ status: 'loading', icon: null })
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    if (!token) return undefined
    const controller = new AbortController()
    setState({ status: 'loading', icon: null })

    fetch(`/api/icons/${encodeURIComponent(uniqueId)}/`, {
      headers: { Authorization: `Token ${token}` },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 404) {
          setState({ status: 'missing', icon: null })
          return
        }
        if (!response.ok) throw new Error('Failed to load icon')
        setState({ status: 'ready', icon: await response.json() })
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setState({ status: 'error', icon: null })
      })

    return () => controller.abort()
  }, [uniqueId, token])

  if (!token) return <Navigate to="/sign-in" replace />

  const { icon } = state
  const isOwner = Boolean(icon && me && icon.created_by === me.username)
  const editable = isOwner && OWNER_EDITABLE.includes(icon.status)

  async function handleDelete() {
    setDeleteError('')
    setDeleting(true)
    try {
      const response = await fetch(
        `/api/icons/${encodeURIComponent(icon.unique_id)}/`,
        {
          method: 'DELETE',
          headers: { Authorization: `Token ${token}` },
        },
      )
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setDeleteError(deleteErrorMessage(response.status, data))
        return
      }
      navigate('/my-submissions', { replace: true })
    } catch (err) {
      setDeleteError(
        err instanceof TypeError
          ? 'Could not reach the server.'
          : 'Could not delete this icon. Try again.',
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="contribute-page">
      <PageHero
        eyebrow="Your studio shelf"
        title="Edit submission"
        lead="Change an icon before it is approved. Once a reviewer approves it, it is locked."
      />

      <div className="wrap contribute-page__body">
        {state.status === 'loading' && (
          <p className="subs-status">Loading icon…</p>
        )}
        {state.status === 'missing' && (
          <p className="subs-status is-error" role="alert">
            This icon was not found.
          </p>
        )}
        {state.status === 'error' && (
          <p className="subs-status is-error" role="alert">
            Could not load this icon. Refresh and try again.
          </p>
        )}

        {state.status === 'ready' && !editable && (
          <p className="subs-note" role="status">
            {isOwner
              ? `This icon is ${icon.status.replace('_', ' ')}, so it can no longer be edited or deleted.`
              : 'You can only edit icons you uploaded.'}
          </p>
        )}

        {state.status === 'ready' && editable && (
          <>
            <IconUploadForm
              key={icon.unique_id}
              token={token}
              username={me?.username}
              icon={icon}
              onSaved={(saved) => setState({ status: 'ready', icon: saved })}
            />

            <div className="edit-danger">
              <div>
                <h2>Delete this icon</h2>
                <p>
                  Removes <code>{icon.unique_id}</code> from your submissions
                  and the review queue. This cannot be undone.
                </p>
              </div>
              {!confirming ? (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setConfirming(true)}
                >
                  Delete icon
                </button>
              ) : (
                <div className="edit-danger__confirm">
                  <span>Delete it for good?</span>
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={deleting}
                    onClick={handleDelete}
                  >
                    {deleting ? 'Deleting…' : 'Yes, delete'}
                  </button>
                  <button
                    type="button"
                    className="btn"
                    disabled={deleting}
                    onClick={() => setConfirming(false)}
                  >
                    Cancel
                  </button>
                </div>
              )}
              {deleteError && (
                <p className="upload-studio__error" role="alert">
                  {deleteError}
                </p>
              )}
            </div>
          </>
        )}

        <div className="subs-footer-links">
          <Link to="/my-submissions">← Back to my submissions</Link>
        </div>
      </div>
    </section>
  )
}
