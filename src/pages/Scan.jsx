import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase, ROOM_PHOTOS_BUCKET } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { roomTypeLabel } from '../config/furnitureCatalog'
import { scanRoomPhoto } from '../lib/aiApi'
import { uid } from '../lib/layoutUtils'
import Spinner from '../components/Spinner'
import { SAMPLE_ROOMS, svgToDataUrl, svgToPngDataUrl } from '../config/sampleRooms'

// Strip the "data:image/...;base64," prefix -> raw base64 for the API.
function splitDataUrl(dataUrl) {
  const [meta, data] = dataUrl.split(',')
  const mediaType = meta.match(/data:(.*?);/)?.[1] || 'image/jpeg'
  return { mediaType, data }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function Scan() {
  const { roomId } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [room, setRoom] = useState(null)
  const [preview, setPreview] = useState(null) // data URL
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')

  // Live camera capture (optional path)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [cameraOn, setCameraOn] = useState(false)

  useEffect(() => {
    ;(async () => {
      const { data } = await supabase.from('rooms').select('*').eq('id', roomId).single()
      if (!data) {
        toast.error('Room not found.')
        navigate('/dashboard')
        return
      }
      setRoom(data)
    })()
    return () => stopCamera()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId])

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      streamRef.current = stream
      setCameraOn(true)
      // wait a tick for the video element to mount
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play().catch(() => {})
        }
      })
    } catch {
      toast.error('Could not access camera. Try uploading a photo instead.')
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setCameraOn(false)
  }

  function capturePhoto() {
    const video = videoRef.current
    if (!video) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
    setPreview(dataUrl)
    setFile(dataUrlToFile(dataUrl))
    setResult(null)
    stopCamera()
  }

  function dataUrlToFile(dataUrl, name) {
    const { mediaType, data } = splitDataUrl(dataUrl)
    const bin = atob(data)
    const arr = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i)
    const ext = mediaType.includes('png') ? 'png' : 'jpg'
    return new File([arr], name || `capture-${Date.now()}.${ext}`, { type: mediaType })
  }

  async function handleFile(e) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setResult(null)
    setError('')
    setPreview(await fileToDataUrl(f))
    stopCamera()
  }

  // Load one of the built-in sample rooms (rasterized to PNG for Claude Vision).
  async function useSample(sample) {
    setResult(null)
    setError('')
    stopCamera()
    const pngDataUrl = await svgToPngDataUrl(sample.svg)
    setPreview(pngDataUrl)
    setFile(dataUrlToFile(pngDataUrl, `sample-${sample.id}.png`))
  }

  async function analyze() {
    if (!preview || !file) return
    setAnalyzing(true)
    setError('')
    try {
      const { mediaType, data } = splitDataUrl(preview)

      // 1) Ask Claude vision for suggestions.
      const suggestions = await scanRoomPhoto({ imageBase64: data, mediaType, roomType: room.room_type })
      setResult(suggestions)

      // 2) Upload photo to Supabase Storage (per-user folder for RLS).
      const path = `${user.id}/${roomId}/${uid()}-${file.name.replace(/\s+/g, '_')}`
      const { error: upErr } = await supabase.storage
        .from(ROOM_PHOTOS_BUCKET)
        .upload(path, file, { upsert: false, contentType: mediaType })

      let photoUrl = path
      if (upErr) {
        // Non-fatal: still show suggestions, warn about storage.
        toast.error('Photo analyzed, but upload to storage failed (check the bucket).')
      } else {
        const { data: pub } = supabase.storage.from(ROOM_PHOTOS_BUCKET).getPublicUrl(path)
        photoUrl = pub?.publicUrl || path
        // 3) Record in room_photos.
        await supabase.from('room_photos').insert({
          room_id: roomId,
          photo_url: photoUrl,
          ai_suggestions: suggestions,
        })
        toast.success('Room analyzed and saved!')
      }
    } catch (err) {
      setError(err?.message || 'Analysis failed.')
      toast.error('Room analysis failed.')
    } finally {
      setAnalyzing(false)
    }
  }

  if (!room) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-brand-600">
        <Spinner className="h-8 w-8" label="Loading…" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <Link to={`/rooms/${roomId}/edit`} className="text-sm text-slate-400 hover:text-slate-100">← Back to editor</Link>
      <h1 className="mt-1 text-2xl font-bold text-ink">Scan your room</h1>
      <p className="text-sm text-slate-400">
        {room.name} · {roomTypeLabel(room.room_type)} — capture or upload a photo for AI suggestions.
      </p>

      {/* sample rooms — try the flow without a real photo */}
      <div className="mt-5 card p-4">
        <p className="text-sm font-semibold text-slate-100">Try a sample room</p>
        <p className="mt-0.5 text-xs text-slate-400">
          No photo handy? Pick an empty room below and let the AI suggest a layout — great for a live demo.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SAMPLE_ROOMS.map((s, i) => (
            <motion.button
              key={s.id}
              onClick={() => useSample(s)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i, duration: 0.3 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.95 }}
              className="group overflow-hidden rounded-xl border border-slate-700 bg-slate-800/60 text-left transition hover:border-brand-500 hover:shadow-lg hover:shadow-brand-900/30"
            >
              <img src={svgToDataUrl(s.svg)} alt={s.label} className="h-20 w-full object-cover transition duration-500 group-hover:scale-110" />
              <span className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-100">
                <span>{s.emoji}</span> {s.label}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* capture controls */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <label className="btn-secondary flex-1 cursor-pointer">
          📁 Upload / Take photo
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFile}
          />
        </label>
        {!cameraOn ? (
          <button onClick={startCamera} className="btn-secondary flex-1">🎥 Use live camera</button>
        ) : (
          <button onClick={stopCamera} className="btn-ghost flex-1">Stop camera</button>
        )}
      </div>

      {/* live camera */}
      {cameraOn && (
        <div className="mt-4 overflow-hidden rounded-2xl bg-black">
          <video ref={videoRef} playsInline muted className="w-full" />
          <div className="flex justify-center bg-black p-3">
            <button onClick={capturePhoto} className="btn-primary">📸 Capture</button>
          </div>
        </div>
      )}

      {/* preview + suggestion overlay */}
      {preview && !cameraOn && (
        <div className="mt-5">
          <div className="relative overflow-hidden rounded-2xl border border-slate-700">
            <img src={preview} alt="Room to analyze" className="w-full" />
            {result?.suggestions?.map((s, i) => (
              <span
                key={i}
                className="absolute flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white shadow-lg ring-2 ring-white"
                style={{
                  left: `${12 + ((i * 23) % 76)}%`,
                  top: `${18 + ((i * 29) % 64)}%`,
                }}
                title={s.title}
              >
                {i + 1}
              </span>
            ))}
          </div>

          <button onClick={analyze} disabled={analyzing} className="btn-primary mt-4 w-full">
            {analyzing ? <Spinner label="Analyzing with Claude…" /> : '✨ Analyze this room'}
          </button>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <span>{error}</span>
          <button onClick={analyze} className="btn-danger !py-1.5 text-xs">Retry</button>
        </div>
      )}

      {/* results */}
      {result && (
        <motion.div
          className="mt-6 space-y-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-300">
                Detected: {result.detected_room_type || 'unknown'}
              </span>
              {result.existing_furniture?.slice(0, 6).map((f, i) => (
                <span key={i} className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-300">{f}</span>
              ))}
            </div>
            {result.summary && <p className="mt-3 text-sm text-slate-200">{result.summary}</p>}
          </div>

          <div className="card p-5">
            <h2 className="text-sm font-semibold text-slate-100">Suggestions</h2>
            <ul className="mt-3 space-y-3">
              {(result.suggestions || []).map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{s.title}</p>
                    <p className="text-sm text-slate-300">{s.detail}</p>
                    {s.landmark && <p className="text-xs text-brand-300">📍 {s.landmark}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      )}
    </div>
  )
}
