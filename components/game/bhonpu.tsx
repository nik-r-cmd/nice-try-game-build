'use client'

import { useEffect, useRef, useState } from 'react'
import { honk } from '@/lib/client/music'
import { cn } from '@/lib/utils'
import type { Mood } from '@/lib/game/types'
import type { MouthOpen } from '@/hooks/use-voice'

const W = 22
const H = 18
const CY = 9

type Cell = { x: number; y: number; k: 'o' | 'body' | 'shine' | 'rim' }

function half(c: number) {
  if (c < 1 || c > 19) return -1
  if (c <= 6) return 2
  return Math.min(8, Math.round(2 + ((c - 6) * 6) / 13))
}

function inside(c: number, r: number) {
  const h = half(c)
  return h >= 0 && Math.abs(r - CY) <= h
}

// The horn is generated from a flare profile so it stays a crisp pixel sprite at any size.
const BODY: Cell[] = (() => {
  const cells: Cell[] = []
  for (let c = 0; c < W; c++) {
    for (let r = 0; r < H; r++) {
      if (!inside(c, r)) continue
      const edge = !inside(c - 1, r) || !inside(c + 1, r) || !inside(c, r - 1) || !inside(c, r + 1)
      let k: Cell['k'] = 'body'
      if (edge) k = 'o'
      else if (c === 18) k = 'rim'
      else if (r === CY - half(c) + 1 && c >= 3 && c <= 15) k = 'shine'
      cells.push({ x: c, y: r, k })
    }
  }
  for (let r = 12; r <= 15; r++) cells.push({ x: 3, y: r, k: 'o' }, { x: 4, y: r, k: 'o' })
  for (let c = 1; c <= 6; c++) cells.push({ x: c, y: 16, k: 'o' })
  return cells
})()

type Px = [number, number]

function brows(mood: Mood, anger: number): Px[] {
  if (mood === 'sad' || mood === 'whisper') return [[11, 7], [12, 6], [14, 6], [15, 7]]
  if (mood === 'happy' && anger < 50) return [[11, 6], [12, 5], [14, 5], [15, 6]]
  if (anger >= 45 || mood === 'angry' || mood === 'shout') return [[11, 6], [12, 7], [14, 7], [15, 6]]
  return [[11, 6], [12, 6], [14, 6], [15, 6]]
}

function mouthPx(open: MouthOpen, mood: Mood): { teeth: Px[]; dark: Px[] } {
  if (open === 0) {
    if (mood === 'happy') return { teeth: [], dark: [[11, 11], [12, 12], [13, 12], [14, 12], [15, 11]] }
    if (mood === 'sad') return { teeth: [], dark: [[11, 13], [12, 12], [13, 12], [14, 12], [15, 13]] }
    return { teeth: [], dark: [[12, 12], [13, 12], [14, 12]] }
  }
  const teeth: Px[] = [[12, 11], [13, 11], [14, 11]]
  const dark: Px[] = [[12, 12], [13, 12], [14, 12]]
  if (open === 2) dark.push([12, 13], [13, 13], [14, 13])
  return { teeth, dark }
}

function Sprite2D({
  anger = 30,
  mood = 'angry',
  mouth = 0,
  speaking = false,
  size = 'lg',
  className,
}: {
  anger?: number
  mood?: Mood
  mouth?: MouthOpen
  speaking?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const a = Math.max(0, Math.min(100, anger))
  const bodyColor = `color-mix(in oklab, var(--chilli) ${a}%, var(--marigold))`
  const scale = 1 + a / 400
  const { teeth, dark } = mouthPx(mouth, mood)
  const width = size === 'sm' ? 'w-24' : size === 'md' ? 'w-36' : 'w-44 sm:w-52'

  return (
    <div className={cn('flex justify-center', className)} aria-hidden="true">
      <div style={{ transform: `scale(${scale})` }} className="transition-transform duration-300">
        <div className={cn(speaking ? 'animate-bob [animation-duration:0.35s]' : 'animate-bob')}>
          <div className={cn(a >= 70 && 'animate-jitter', a >= 90 && '[animation-duration:0.09s]')}>
            <svg viewBox={`0 0 ${W} ${H}`} className={cn(width, 'h-auto')} shapeRendering="crispEdges">
              {BODY.map(({ x, y, k }) => (
                <rect
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  width={1}
                  height={1}
                  fill={k === 'o' ? 'var(--ink)' : k === 'body' ? bodyColor : 'var(--cream)'}
                  fillOpacity={k === 'shine' ? 0.55 : 1}
                />
              ))}
              {[11, 12, 14, 15].map((x) =>
                [8, 9].map((y) => <rect key={`e${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--cream)" />),
              )}
              <rect x={12} y={9} width={1} height={1} fill="var(--ink)" />
              <rect x={15} y={9} width={1} height={1} fill="var(--ink)" />
              {brows(mood, a).map(([x, y]) => (
                <rect key={`b${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--ink)" />
              ))}
              {teeth.map(([x, y]) => (
                <rect key={`t${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--cream)" />
              ))}
              {dark.map(([x, y]) => (
                <rect key={`m${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--ink)" />
              ))}
              {a >= 80 && (
                <>
                  <rect x={20} y={4} width={1} height={1} fill="var(--ink)" />
                  <rect x={21} y={2} width={1} height={1} fill="var(--ink)" />
                  <rect x={20} y={13} width={1} height={1} fill="var(--ink)" />
                  <rect x={21} y={15} width={1} height={1} fill="var(--ink)" />
                </>
              )}
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}

const SIZE = { sm: 112, md: 172, lg: 232 }
const HEX = { ink: '#1b1512', chilli: '#d52b1e', marigold: '#f4a619', cream: '#f6ead0' }

type Props = Parameters<typeof Sprite2D>[0]

/** Bhonpu in 3D: the same pixel horn built from blocks. The flat sprite stays if WebGL is unavailable. */
export function Bhonpu(props: Props) {
  const host = useRef<HTMLDivElement>(null)
  const live = useRef(props)
  live.current = props
  const spin = useRef(0)
  const [ready, setReady] = useState(false)
  const px = SIZE[props.size ?? 'lg']

  useEffect(() => {
    let stop = () => {}
    let cancelled = false
    import('three')
      .then((THREE) => {
        const el = host.current
        if (cancelled || !el) return
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        renderer.setSize(px, px * 0.9)
        el.appendChild(renderer.domElement)
        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(32, 1 / 0.9, 1, 100)
        camera.position.set(0, 1.5, 40)
        camera.lookAt(0, -0.5, 0)
        scene.add(new THREE.AmbientLight(0xffffff, 1.7))
        const sun = new THREE.DirectionalLight(0xffffff, 1.6)
        sun.position.set(6, 12, 14)
        scene.add(sun)

        const horn = new THREE.Group()
        scene.add(horn)
        const cube = new THREE.BoxGeometry(0.96, 0.96, 0.96)
        const material = (color: string) => new THREE.MeshLambertMaterial({ color })
        const skin = material(HEX.marigold)
        const ink = material(HEX.ink)
        const cream = material(HEX.cream)
        type V = [number, number, number]
        const place = (parent: InstanceType<typeof THREE.Group>, mat: typeof skin, cells: V[]) => {
          const mesh = new THREE.InstancedMesh(cube, mat, cells.length)
          const m = new THREE.Matrix4()
          cells.forEach(([x, y, z], i) => mesh.setMatrixAt(i, m.makeTranslation(x - 10.5, CY - y, z)))
          parent.add(mesh)
        }

        // a hollow horn: each column of the flare profile becomes a ring
        const shell: V[] = []
        const lip: V[] = []
        for (let c = 1; c <= 19; c++) {
          const h = half(c)
          for (let dy = -h; dy <= h; dy++) {
            for (let z = -h; z <= h; z++) {
              const d = Math.hypot(dy, z)
              if (d > h + 0.4 || d < h - 1) continue
              ;(c === 19 || c === 1 ? lip : shell).push([c, CY + dy, z])
            }
          }
        }
        const stand: V[] = []
        for (let y = 11; y <= 16; y++) stand.push([3, y, 0], [4, y, 0])
        for (let x = 1; x <= 7; x++) for (let z = -2; z <= 2; z++) stand.push([x, 17, z])
        place(horn, skin, shell)
        place(horn, ink, [...lip, ...stand])

        const face = new THREE.Group()
        horn.add(face)
        // features sit just proud of the curved side that faces the player
        const onSide = ([x, y]: Px, lift = 0): V => {
          const h = half(x)
          const dy = Math.min(Math.abs(y - CY), h)
          return [x, y, Math.round(Math.sqrt(h * h - dy * dy)) + 1 + lift]
        }
        let faceKey = ''
        const drawFace = (mood: Mood, anger: number, mouth: MouthOpen) => {
          const key = `${mood}:${anger >= 45}:${anger < 50}:${mouth}`
          if (key === faceKey) return
          faceKey = key
          face.children.slice().forEach((child) => {
            ;(child as InstanceType<typeof THREE.InstancedMesh>).dispose()
            face.remove(child)
          })
          const { teeth, dark } = mouthPx(mouth, mood)
          const eyes: Px[] = [11, 12, 14, 15].flatMap((x): Px[] => [[x, 8], [x, 9]])
          place(face, cream, [...eyes, ...teeth].map((p) => onSide(p)))
          place(face, ink, [...brows(mood, anger), ...dark].map((p) => onSide(p, 0.4)))
          place(face, ink, ([[12, 9], [15, 9]] as Px[]).map((p) => onSide(p, 0.6)))
        }

        const red = new THREE.Color(HEX.chilli)
        const gold = new THREE.Color(HEX.marigold)
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        let raf = 0
        const frame = (t: number) => {
          const { anger = 30, mood = 'angry', mouth = 0, speaking = false } = live.current
          const a = Math.max(0, Math.min(100, anger)) / 100
          drawFace(mood, anger, mouth)
          skin.color.lerpColors(gold, red, a)
          const s = t / 1000
          spin.current *= 0.93
          horn.rotation.y = -0.16 + (calm ? 0 : Math.sin(s * 1.1) * 0.14) + spin.current
          horn.rotation.z = calm || a < 0.7 ? 0 : Math.sin(s * 45) * 0.02 * a
          horn.position.y = calm ? 0 : Math.sin(s * (speaking ? 14 : 2.6)) * (speaking ? 0.45 : 0.3)
          const punch = 1 + mouth * 0.035
          horn.scale.set(punch, 2 - punch, punch)
          renderer.render(scene, camera)
          raf = requestAnimationFrame(frame)
        }
        raf = requestAnimationFrame(frame)
        setReady(true)
        stop = () => {
          cancelAnimationFrame(raf)
          cube.dispose()
          skin.dispose()
          ink.dispose()
          cream.dispose()
          renderer.dispose()
          renderer.forceContextLoss()
          renderer.domElement.remove()
        }
      })
      .catch((err) => console.warn('[nice-try] 3D horn unavailable:', err))
    return () => {
      cancelled = true
      stop()
    }
  }, [px])

  return (
    <div
      className={cn('flex justify-center', props.className)}
      aria-hidden="true"
      onClick={() => {
        spin.current = Math.PI * 2
        honk()
      }}
    >
      <div ref={host} />
      {!ready && <Sprite2D {...props} className={undefined} />}
    </div>
  )
}
