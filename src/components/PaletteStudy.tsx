import type { CSSProperties, ReactNode } from 'react'
import { paletteLabel, type Realisation } from '../content/site'

/** Motif propre à chaque univers, dessiné dans un cadre 400 × 300. */
const motifs: Record<Realisation['id'], ReactNode> = {
  savane: (
    <>
      <circle cx="285" cy="118" r="86" fill="none" stroke="#C9A678" strokeOpacity=".55" strokeWidth="1.5" />
      <circle cx="285" cy="118" r="64" fill="#E3CDA6" />
      <path d="M262,134L257,102L273,116L285,95L297,116L313,102L308,134Z" fill="none" stroke="#7A5C43" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="257" cy="99" r="3.5" fill="#7A5C43" />
      <circle cx="285" cy="91" r="3.5" fill="#7A5C43" />
      <circle cx="313" cy="99" r="3.5" fill="#7A5C43" />
      <path d="M0,228C80,200 150,214 220,224S340,204 400,220V300H0Z" fill="#D9BE93" />
      <path d="M124,236C126,204 119,184 125,150M124,186C110,170 100,164 90,152M125,174C139,160 151,156 162,148" fill="none" stroke="#7A5C43" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="124" cy="140" rx="64" ry="16" fill="#8E9B77" />
      <ellipse cx="90" cy="148" rx="34" ry="10" fill="#A2AD8B" />
      <ellipse cx="163" cy="143" rx="38" ry="11" fill="#7F8D6A" />
      <path d="M0,256C100,236 200,262 400,244V300H0Z" fill="#C9A678" />
      {[38, 206, 334].map((x) => (
        <path key={x} d={`M${x},262q-6,-22 -13,-28M${x},262q0,-26 2,-36M${x},262q8,-20 15,-25`} fill="none" stroke="#8E9B77" strokeWidth="3" strokeLinecap="round" />
      ))}
      {[[60, 70], [196, 52], [352, 196]].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x},${y - 9}L${x + 2.5},${y - 2.5}L${x + 9},${y}L${x + 2.5},${y + 2.5}L${x},${y + 9}L${x - 2.5},${y + 2.5}L${x - 9},${y}L${x - 2.5},${y - 2.5}Z`} fill="#7A5C43" opacity=".7" />
      ))}
    </>
  ),
  'dix-ans': (
    <>
      <text x="176" y="238" textAnchor="middle" fontFamily="'Instrument Serif', Georgia, serif" fontSize="270" fill="none" stroke="#F1C9CC" strokeWidth="1.6">
        10
      </text>
      <text x="318" y="236" fontFamily="'Instrument Serif', Georgia, serif" fontStyle="italic" fontSize="44" fill="#FFF8F3">
        ans
      </text>
      {[[42, 60, 20, 14], [96, 36, -30, 10], [338, 70, 50, 13], [364, 150, -12, 9], [28, 208, 64, 11], [228, 34, 12, 8], [300, 268, -40, 12], [84, 268, 24, 9]].map(([x, y, r, s]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={s} ry={s * 0.6} transform={`rotate(${r} ${x} ${y})`} fill={s > 11 ? '#F1C9CC' : s > 9 ? '#C2283E' : '#FFFFFF'} opacity=".92" />
      ))}
      <g transform="rotate(9 318 122)">
        <rect x="282" y="72" width="74" height="104" rx="3" fill="#FFF8F3" />
        <rect x="287" y="77" width="64" height="94" rx="2" fill="none" stroke="#C2283E" strokeWidth=".8" />
        <text x="319" y="101" textAnchor="middle" fontFamily="'Instrument Serif', Georgia, serif" fontStyle="italic" fontSize="17" fill="#9E1B2E">
          Menu
        </text>
        <path d="M300,114H338M296,126H342M303,138H335M296,150H342M306,161H332" stroke="#9E1B2E" strokeOpacity=".5" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </>
  ),
  maison: (
    <>
      <path d="M150,196V92A50,50 0 0 1 250,92V196" fill="#F7F1E6" stroke="#B99F7F" strokeWidth="2" />
      <path d="M200,42V196M150,110H250M150,152H250" stroke="#B99F7F" strokeWidth="1.4" opacity=".7" />
      <path d="M200,0V30" stroke="#4D4237" strokeWidth="1.5" />
      <path d="M176,58A24,24 0 0 1 224,58Z" fill="#D8C7AD" stroke="#4D4237" strokeWidth="1.5" />
      {/* chaises */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(200 0) scale(${s} 1)`}>
          <path d="M134,262L138,170Q152,160 166,170L170,262Z" fill="#D8C7AD" stroke="#4D4237" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M138,214H168" stroke="#FFFFFF" strokeWidth="6" />
        </g>
      ))}
      {/* table nappée */}
      <path d="M96,186H304L316,262H84Z" fill="#FFFFFF" stroke="#4D4237" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M92,178H308V188H92Z" fill="#FFFFFF" stroke="#4D4237" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M128,190L122,262M168,190L165,262M232,190L235,262M272,190L278,262" stroke="#D8C7AD" strokeWidth="1.4" />
      {[130, 200, 270].map((x) => (
        <ellipse key={x} cx={x} cy="176" rx="17" ry="3.6" fill="#FFFFFF" stroke="#4D4237" strokeWidth="1.2" />
      ))}
      <path d="M165,176V150M165,150C158,140 156,132 160,122M165,152C172,142 176,136 174,126M165,158C160,152 154,150 150,146" fill="none" stroke="#8D9A85" strokeWidth="2" strokeLinecap="round" />
      <path d="M160,176L162,162H168L170,176Z" fill="#EDE4D4" stroke="#4D4237" strokeWidth="1.2" />
      <path d="M40,262H360" stroke="#4D4237" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  'rose-gold': (
    <>
      <defs>
        <linearGradient id="motif-rg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F2CDBD" />
          <stop offset=".35" stopColor="#C98F7A" />
          <stop offset=".6" stopColor="#B06E52" />
          <stop offset=".8" stopColor="#E9BBA8" />
          <stop offset="1" stopColor="#C08670" />
        </linearGradient>
      </defs>
      <circle cx="118" cy="120" r="74" fill="#F0C9C8" />
      <circle cx="272" cy="176" r="88" fill="#E7B3B8" opacity=".75" />
      <circle cx="226" cy="84" r="46" fill="#DD9CA6" opacity=".7" />
      <circle cx="168" cy="158" r="78" fill="none" stroke="url(#motif-rg)" strokeWidth="7" />
      <circle cx="246" cy="138" r="54" fill="none" stroke="url(#motif-rg)" strokeWidth="5" />
      <circle cx="272" cy="206" r="32" fill="none" stroke="url(#motif-rg)" strokeWidth="4" />
      {[[330, 60, 15], [64, 232, 12], [356, 250, 8], [44, 52, 8], [196, 34, 6]].map(([x, y, s]) => (
        <path key={`${x}-${y}`} d={`M${x},${y - s}L${x + s * 0.24},${y - s * 0.24}L${x + s},${y}L${x + s * 0.24},${y + s * 0.24}L${x},${y + s}L${x - s * 0.24},${y + s * 0.24}L${x - s},${y}L${x - s * 0.24},${y - s * 0.24}Z`} fill="url(#motif-rg)" />
      ))}
      {[[98, 268], [130, 44], [312, 118], [364, 170], [220, 270], [30, 150]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" fill="#B06E52" opacity=".8" />
      ))}
    </>
  ),
  traditions: (
    <>
      {/* médaillon inspiré du wax */}
      <circle cx="128" cy="150" r="104" fill="#E9A820" />
      <circle cx="128" cy="150" r="90" fill="#1F2D6B" />
      {Array.from({ length: 14 }, (_, i) => (
        <ellipse key={i} cx="128" cy="86" rx="11" ry="24" transform={`rotate(${(i * 360) / 14} 128 150)`} fill={i % 2 ? '#C4532D' : '#E9A820'} />
      ))}
      <circle cx="128" cy="150" r="40" fill="#2F7D5B" />
      <circle cx="128" cy="150" r="27" fill="none" stroke="#FFF6E2" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" />
      <circle cx="128" cy="150" r="13" fill="#E9A820" />
      {/* calebasse gravée */}
      <path d="M296,66C286,66 284,78 288,92C292,106 276,112 266,128C250,154 262,196 300,198C338,196 350,154 334,128C324,112 308,106 312,92C316,78 306,66 296,66Z" fill="#A9733B" />
      <path d="M266,146C286,156 314,156 334,146M262,166C286,178 314,178 338,166" fill="none" stroke="#FFF6E2" strokeWidth="2" strokeLinecap="round" opacity=".85" />
      <path d="M276,156L283,166L290,157L297,167L304,157L311,167L318,157L325,166" fill="none" stroke="#E9A820" strokeWidth="2" strokeLinejoin="round" />
      {/* louche traditionnelle */}
      <path d="M372,40L352,182" stroke="#A9733B" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="349" cy="204" rx="22" ry="27" transform="rotate(8 349 204)" fill="#C4532D" />
      <ellipse cx="349" cy="204" rx="13" ry="17" transform="rotate(8 349 204)" fill="none" stroke="#FFF6E2" strokeWidth="1.6" opacity=".7" />
      {/* panier tressé */}
      <path d="M232,226H330L318,286H244Z" fill="#E9A820" />
      <path d="M226,220H336V232H226Z" fill="#C4532D" />
      <path d="M238,246H324M241,260H321M244,274H318M256,232L262,286M281,232V286M306,232L300,286" stroke="#1F2D6B" strokeWidth="2" opacity=".7" />
      <path d="M0,290L20,274L40,290L60,274L80,290L100,274L120,290L140,274L160,290L180,274L200,290" fill="none" stroke="#E9A820" strokeWidth="3" strokeLinejoin="round" />
    </>
  ),
}

type Props = { item: Realisation; index: number; shape: 'tall' | 'wide' }

/** Panneau éditorial présenté comme une étude de palette quand le projet n'a pas encore de photo. */
export function PaletteStudy({ item, index, shape }: Props) {
  return (
    <div
      className={`study study--${shape} study--${item.id}`}
      style={{ '--bg': item.panel.background, '--fg': item.panel.ink } as CSSProperties}
      role="img"
      aria-label={`${paletteLabel} pour « ${item.title} » : ${item.palette.map((s) => s.name).join(', ')}.`}
      data-reveal-inner
    >
      <p className="study__label">
        {paletteLabel} <span>N° {String(index + 1).padStart(2, '0')}</span>
      </p>
      <svg className="study__motif" viewBox="0 0 400 300" aria-hidden="true" focusable="false">
        {motifs[item.id]}
      </svg>
      <div className="study__foot">
        <p className="study__title">{item.title}</p>
        <ul className="study__swatches">
          {item.palette.map((s) => (
            <li key={s.name}>
              <span style={{ background: s.color }} />
              {s.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
