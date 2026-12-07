import { images } from '../../content/site'
import { openingPath, wallPath, type ArchSpec, type SceneConfig } from './scene'

type WallProps = { cfg: SceneConfig; spec: ArchSpec; index: number }

const svgProps = (cfg: SceneConfig) => ({
  viewBox: `${-cfg.viewBox.w / 2} ${-cfg.viewBox.h / 2} ${cfg.viewBox.w} ${cfg.viewBox.h}`,
  preserveAspectRatio: 'xMidYMid slice',
  focusable: false as const,
})

/** Sol attaché à un plan : il prolonge le seuil vers le spectateur, avec l'allée qui file au point de fuite. */
function Apron({ cfg, id }: { cfg: SceneConfig; id: string }) {
  const { floor } = cfg.arch
  const r = cfg.runner
  const far = 4000
  return (
    <>
      <rect x={-4000} y={floor} width={8000} height={far} fill={`url(#apron-${id})`} />
      <path d={`M${-r * floor},${floor}L${r * floor},${floor}L${r * far},${far}L${-r * far},${far}Z`} fill="#F8F2E8" />
      <path
        d={`M${-r * floor},${floor}L${-r * far},${far}M${r * floor},${floor}L${r * far},${far}`}
        stroke="#D9CBB8"
        strokeWidth={3}
        fill="none"
      />
      <rect x={-4000} y={floor} width={8000} height={90} fill={`url(#contact-${id})`} />
    </>
  )
}

function ApronDefs({ cfg, id }: { cfg: SceneConfig; id: string }) {
  const { floor } = cfg.arch
  return (
    <>
      <linearGradient id={`apron-${id}`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={floor} y2={floor + 520}>
        <stop offset="0" stopColor="#D8C9B7" />
        <stop offset="1" stopColor="#E8DCCD" />
      </linearGradient>
      <linearGradient id={`contact-${id}`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={floor} y2={floor + 90}>
        <stop offset="0" stopColor="#8E7A68" stopOpacity=".28" />
        <stop offset="1" stopColor="#8E7A68" stopOpacity="0" />
      </linearGradient>
    </>
  )
}

/** Face arrière du mur : c'est elle qui donne son épaisseur visible à l'ouverture. */
export function ArchBack({ cfg, spec, index }: WallProps) {
  const id = `b${index}`
  const { half } = cfg.arch
  return (
    <svg className="layer" data-z={spec.back} {...svgProps(cfg)}>
      <defs>
        <linearGradient id={`reveal-${id}`} gradientUnits="userSpaceOnUse" x1={-half - 80} x2={half + 80} y1={0} y2={0}>
          <stop offset="0" stopColor="#F6EEE2" />
          <stop offset=".5" stopColor="#D9CBBB" />
          <stop offset="1" stopColor="#C2B1A1" />
        </linearGradient>
        <ApronDefs cfg={cfg} id={id} />
      </defs>
      <Apron cfg={cfg} id={id} />
      <path d={wallPath(cfg.arch)} fillRule="evenodd" fill={`url(#reveal-${id})`} />
    </svg>
  )
}

/** Face avant : pierre claire, bandeau d'archivolte, assises, ombre végétale et rideaux éventuels. */
export function ArchFront({ cfg, spec, index }: WallProps) {
  const id = `f${index}`
  const { half, apex, floor, band } = cfg.arch
  const spring = apex + half
  const outer = half + band
  const reach = 2700

  const courses: string[] = []
  for (let y = apex - band - 70; y > -1900; y -= 130) courses.push(`M${-reach},${y}H${reach}`)
  for (let y = apex - band + 60; y < floor; y += 130) {
    const edge = y < spring ? Math.sqrt(Math.max(0, outer * outer - (y - spring) * (y - spring))) + 16 : outer + 16
    courses.push(`M${-reach},${y}H${-edge}M${edge},${y}H${reach}`)
  }

  const joints: string[] = []
  for (let deg = 195; deg < 360; deg += 15) {
    if (Math.abs(deg - 270) < 8) continue
    const a = (deg * Math.PI) / 180
    joints.push(
      `M${(Math.cos(a) * half).toFixed(1)},${(spring + Math.sin(a) * half).toFixed(1)}L${(Math.cos(a) * outer).toFixed(1)},${(spring + Math.sin(a) * outer).toFixed(1)}`,
    )
  }
  for (let y = spring + 110; y < floor - 60; y += 110) joints.push(`M${-outer},${y}H${-half}M${half},${y}H${outer}`)

  const shadow = images.leafShadow.src
  const sw = cfg.viewBox.w * 0.62
  return (
    <svg className="layer" data-z={spec.front} {...svgProps(cfg)}>
      <defs>
        <linearGradient id={`stone-${id}`} gradientUnits="userSpaceOnUse" x1={-cfg.viewBox.w * 0.7} x2={cfg.viewBox.w * 0.7} y1={-200} y2={200}>
          <stop offset="0" stopColor={spec.tone[0]} />
          <stop offset="1" stopColor={spec.tone[1]} />
        </linearGradient>
        <linearGradient id={`trim-${id}`} gradientUnits="userSpaceOnUse" x1={-outer} x2={outer} y1={0} y2={0}>
          <stop offset="0" stopColor="#EFE5D8" />
          <stop offset="1" stopColor="#FDF9F3" />
        </linearGradient>
        <linearGradient id={`curtain-${id}`} gradientUnits="userSpaceOnUse" x1={-half} x2={half} y1={0} y2={0}>
          <stop offset="0" stopColor="#EFE5D8" />
          <stop offset=".3" stopColor="#FFFCF7" />
          <stop offset=".7" stopColor="#FBF6EE" />
          <stop offset="1" stopColor="#F2E9DC" />
        </linearGradient>
        <clipPath id={`wall-${id}`}>
          <path d={wallPath(cfg.arch)} clipRule="evenodd" />
        </clipPath>
        <ApronDefs cfg={cfg} id={id} />
      </defs>

      <Apron cfg={cfg} id={id} />
      <path d={wallPath(cfg.arch)} fillRule="evenodd" fill={`url(#stone-${id})`} />
      <path d={courses.join('')} stroke="#BFAE9A" strokeOpacity=".3" strokeWidth={2} fill="none" />

      {spec.shadow && (
        <image
          href={shadow}
          x={-cfg.viewBox.w * 0.84}
          y={-cfg.viewBox.h * 0.4}
          width={sw}
          height={sw}
          opacity={0.5}
          clipPath={`url(#wall-${id})`}
          transform={spec.shadow === 'right' ? 'scale(-1 1)' : undefined}
        />
      )}

      {/* archivolte et piédroits */}
      <path
        d={`${openingPath(outer, spring, floor)} ${openingPath(half, spring, floor)}`}
        fillRule="evenodd"
        fill={`url(#trim-${id})`}
        stroke="#CDBDA9"
        strokeOpacity=".7"
        strokeWidth={2}
      />
      <path d={joints.join('')} stroke="#BFAE9A" strokeOpacity=".45" strokeWidth={2} fill="none" />
      <path
        d={`M-22,${apex + 4}L-32,${apex - band - 18}H32L22,${apex + 4}Z`}
        fill="#FDF9F3"
        stroke="#CDBDA9"
        strokeOpacity=".8"
        strokeWidth={2}
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <rect x={half - 8} y={spring - 12} width={band + 22} height={24} fill="#FBF6EE" stroke="#CDBDA9" strokeOpacity=".7" strokeWidth={2} />
          <rect x={half - 10} y={floor - 46} width={band + 30} height={46} fill="#F6EEE3" stroke="#CDBDA9" strokeOpacity=".7" strokeWidth={2} />
        </g>
      ))}

      {spec.curtains && <Curtains cfg={cfg} id={id} />}
    </svg>
  )
}

/** Rideaux ivoire retenus par une embrasse de chaque côté de l'ouverture. */
function Curtains({ cfg, id }: { cfg: SceneConfig; id: string }) {
  const { half, apex, floor } = cfg.arch
  const spring = apex + half
  const tie = spring + (floor - spring) * 0.42
  const k = half / 360
  const side = (
    <>
      <path
        d={`M6,${apex}C${-half * 0.55},${apex} ${-half},${spring - half * 0.55} ${-half},${spring}V${floor}H${-half + 86 * k}C${-half + 70 * k},${tie + 200 * k} ${-half + 24 * k},${tie + 80 * k} ${-half + 40 * k},${tie}C${-half + 150 * k},${spring + 40 * k} ${-70 * k},${apex + 150 * k} 6,${apex}Z`}
        fill={`url(#curtain-${id})`}
        stroke="#DCCFBD"
        strokeWidth={2}
      />
      {[0.25, 0.5, 0.75].map((t) => (
        <path
          key={t}
          d={`M${-half * (0.3 + t * 0.6)},${apex + half * (1 - Math.sqrt(1 - Math.pow(0.3 + t * 0.6, 2))) + 4}C${-half + (150 - 90 * t) * k},${spring + 20 * k} ${-half + 60 * k},${tie - 60 * k} ${-half + 38 * k},${tie}`}
          stroke="#D9CBB8"
          strokeOpacity=".7"
          strokeWidth={2}
          fill="none"
        />
      ))}
      {[0.3, 0.6].map((t) => (
        <path
          key={t}
          d={`M${-half + 38 * k},${tie + 8 * k}C${-half + (30 + 20 * t) * k},${tie + 120 * k} ${-half + (40 + 40 * t) * k},${floor - 160 * k} ${-half + (20 + 70 * t) * k},${floor}`}
          stroke="#D9CBB8"
          strokeOpacity=".7"
          strokeWidth={2}
          fill="none"
        />
      ))}
      <rect x={-half - 2} y={tie - 9 * k} width={48 * k} height={18 * k} rx={8 * k} fill="#B7AAC5" />
    </>
  )
  return (
    <g>
      {side}
      <g transform="scale(-1 1)">{side}</g>
    </g>
  )
}

/** Drapé suspendu entre deux arches : une retombée longue d'un côté, courte de l'autre. */
export function Drape({ cfg }: { cfg: SceneConfig }) {
  const wide = cfg.viewBox.w > cfg.viewBox.h
  const hx = wide ? 560 : 300
  const hy = wide ? -520 : -620
  const sag = wide ? -200 : -400
  const d = sag - hy
  const tail = (side: number, len: number) =>
    `M${side * (hx + 44)},${hy - 24}L${side * (hx - 56)},${hy - 8}L${side * (hx - 64)},${hy + len * 0.34}L${side * (hx - 26)},${hy + len * 0.56}L${side * (hx - 40)},${hy + len * 0.78}L${side * (hx + 12)},${hy + len}L${side * (hx + 70)},${hy + len * 0.9}Z`
  const folds = (side: number, len: number) =>
    [-30, 0, 30].map((o) => `M${side * (hx + o)},${hy - 10}L${side * (hx + o * 0.7 - 6)},${hy + len * (0.6 + (o + 30) / 200)}`).join('')
  return (
    <svg className="layer" data-z={cfg.drapeZ} {...svgProps(cfg)}>
      <defs>
        <linearGradient id="drape-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1E8DB" />
          <stop offset=".45" stopColor="#FFFDF8" />
          <stop offset="1" stopColor="#EADFD0" />
        </linearGradient>
      </defs>
      <path d={tail(-1, wide ? 760 : 560)} fill="url(#drape-fill)" stroke="#DCCFBD" strokeWidth={2} />
      <path d={tail(1, wide ? 470 : 360)} fill="url(#drape-fill)" stroke="#DCCFBD" strokeWidth={2} />
      <path d={folds(-1, wide ? 760 : 560) + folds(1, wide ? 470 : 360)} stroke="#D9CBB8" strokeWidth={2} fill="none" strokeOpacity=".8" />
      <path
        d={`M${-hx},${hy}C${-hx * 0.5},${sag + d * 0.34} ${hx * 0.5},${sag + d * 0.34} ${hx},${hy + 14}C${hx * 0.5},${hy + d * 0.3} ${-hx * 0.5},${hy + d * 0.26} ${-hx},${hy}Z`}
        fill="url(#drape-fill)"
        stroke="#DCCFBD"
        strokeWidth={2}
      />
      {[0.25, 0.5, 0.75].map((t) => (
        <path
          key={t}
          d={`M${-hx},${hy}C${-hx * 0.5},${hy + d * (0.3 + t * 0.95)} ${hx * 0.5},${hy + d * (0.3 + t * 0.95)} ${hx},${hy + 14}`}
          stroke="#D9CBB8"
          strokeOpacity=".75"
          strokeWidth={2}
          fill="none"
        />
      ))}
      {[-1, 1].map((side) => (
        <g key={side}>
          <circle cx={side * hx} cy={hy} r={30} fill="#FBF6EE" stroke="#DCCFBD" strokeWidth={2} />
          <circle cx={side * hx} cy={hy} r={13} fill="#B7AAC5" />
        </g>
      ))}
    </svg>
  )
}
