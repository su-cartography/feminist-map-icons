import { useEffect, useRef, useState } from 'react'

const SIZE = 512
const COLORS = ['#5b3d9a', '#2c2438', '#e85a8c', '#c48a00', '#24522f', '#ffffff']

function strokesToSvg(strokes) {
  const paths = strokes
    .map((stroke) => {
      if (stroke.points.length < 2) return ''
      const d = stroke.points
        .map((point, index) =>
          index === 0
            ? `M ${point[0]} ${point[1]}`
            : `L ${point[0]} ${point[1]}`,
        )
        .join(' ')
      return `<path d="${d}" fill="none" stroke="${stroke.color}" stroke-width="${stroke.width}" stroke-linecap="round" stroke-linejoin="round" />`
    })
    .filter(Boolean)
    .join('')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}">${paths}</svg>`
}

function drawStrokes(ctx, strokes) {
  ctx.clearRect(0, 0, SIZE, SIZE)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, SIZE, SIZE)
  for (const stroke of strokes) {
    if (stroke.points.length < 2) continue
    ctx.beginPath()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = stroke.width
    stroke.points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point[0], point[1])
      else ctx.lineTo(point[0], point[1])
    })
    ctx.stroke()
  }
}

function pointFromEvent(canvas, event) {
  const rect = canvas.getBoundingClientRect()
  const source = event.touches?.[0] || event
  return [
    ((source.clientX - rect.left) / rect.width) * SIZE,
    ((source.clientY - rect.top) / rect.height) * SIZE,
  ]
}

export default function IconDrawCanvas({ onReady }) {
  const canvasRef = useRef(null)
  const drawingRef = useRef(false)
  const [strokes, setStrokes] = useState([])
  const [color, setColor] = useState(COLORS[0])
  const [width, setWidth] = useState(14)
  const [error, setError] = useState('')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    drawStrokes(ctx, strokes)
  }, [strokes])

  function startStroke(event) {
    event.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return
    drawingRef.current = true
    const point = pointFromEvent(canvas, event)
    setStrokes((current) => [
      ...current,
      { color, width, points: [point] },
    ])
  }

  function moveStroke(event) {
    if (!drawingRef.current) return
    event.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return
    const point = pointFromEvent(canvas, event)
    setStrokes((current) => {
      if (!current.length) return current
      const next = current.slice()
      const last = { ...next[next.length - 1] }
      last.points = [...last.points, point]
      next[next.length - 1] = last
      return next
    })
  }

  function endStroke() {
    drawingRef.current = false
  }

  function undo() {
    setStrokes((current) => current.slice(0, -1))
    setError('')
  }

  function clearAll() {
    setStrokes([])
    setError('')
  }

  async function useDrawing() {
    setError('')
    if (!strokes.some((stroke) => stroke.points.length > 1)) {
      setError('Draw something first.')
      return
    }

    const canvas = canvasRef.current
    const svgText = strokesToSvg(strokes)
    const svgFile = new File([svgText], 'drawn-icon.svg', {
      type: 'image/svg+xml',
    })

    const pngBlob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    )
    if (!pngBlob) {
      setError('Could not export that drawing.')
      return
    }
    const pngFile = new File([pngBlob], 'drawn-icon.png', {
      type: 'image/png',
    })
    onReady?.({ pngFile, svgFile })
  }

  return (
    <div className="draw-studio">
      <div className="draw-studio__tools">
        <div className="draw-studio__colors" role="group" aria-label="Stroke color">
          {COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              className={
                color === swatch
                  ? 'draw-swatch is-active'
                  : 'draw-swatch'
              }
              style={{ background: swatch }}
              aria-label={`Color ${swatch}`}
              aria-pressed={color === swatch}
              onClick={() => setColor(swatch)}
            />
          ))}
        </div>
        <label className="draw-studio__width">
          Thickness
          <input
            type="range"
            min="4"
            max="36"
            value={width}
            onChange={(event) => setWidth(Number(event.target.value))}
          />
        </label>
        <div className="draw-studio__actions">
          <button type="button" className="btn" onClick={undo} disabled={!strokes.length}>
            Undo
          </button>
          <button
            type="button"
            className="btn"
            onClick={clearAll}
            disabled={!strokes.length}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="draw-studio__stage">
        <canvas
          ref={canvasRef}
          className="draw-studio__canvas"
          width={SIZE}
          height={SIZE}
          onMouseDown={startStroke}
          onMouseMove={moveStroke}
          onMouseUp={endStroke}
          onMouseLeave={endStroke}
          onTouchStart={startStroke}
          onTouchMove={moveStroke}
          onTouchEnd={endStroke}
        />
      </div>

      {error && (
        <p className="draw-studio__error" role="alert">
          {error}
        </p>
      )}

      <button type="button" className="draw-studio__continue" onClick={useDrawing}>
        Continue with this drawing
      </button>
    </div>
  )
}
