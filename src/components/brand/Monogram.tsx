import { MONOGRAM, MONOGRAM_BOX } from './monogram-path'

/** Monogramme YNA, dans la couleur du texte. */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={MONOGRAM_BOX} fill="currentColor" aria-hidden="true" focusable="false">
      <path d={MONOGRAM} fillRule="evenodd" />
    </svg>
  )
}

/**
 * Le geste de la plume, dans l'ordre où la main écrirait le monogramme : [tracé, largeur, durée].
 * Ces traits servent de masque : ils découvrent le vrai contour, pleins et déliés compris.
 */
const pen: [string, number, number][] = [
  ['M96,14L292,408V712', 206, 0.62],                                        // Y : le plein et le fût
  ['M306,414L486,62', 52, 0.3],                                             // Y : le délié qui remonte
  ['M410,34H566', 62, 0.16],
  ['M488,66L940,428', 96, 0.44],                                            // N : la première oblique
  ['M930,446V50', 62, 0.26],
  ['M468,676V258', 62, 0.28],                                               // N : le second fût
  ['M462,286L906,642', 104, 0.42],
  ['M872,628C930,716 1060,716 1128,632C1186,556 1196,452 1184,332', 84, 0.46],  // la boucle du A
  ['M900,664C856,560 900,484 960,438C1020,394 1132,352 1130,284C1126,246 1088,258 1058,300C1030,338 1000,336 1010,302L1096,84L1118,14', 74, 0.78],
  ['M1112,10L1322,704', 226, 0.52],                                         // A : le grand plein
]

/** Le monogramme prêt à être écrit : chaque trait attend d'être déroulé (strokeDashoffset 1 → 0, durée en data-d). */
export function WrittenMonogram({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={MONOGRAM_BOX} aria-hidden="true" focusable="false">
      <defs>
        <mask id="yna-plume" maskUnits="userSpaceOnUse" x="-20" y="-20" width="1480" height="763">
          <g fill="none" stroke="#fff">
            {pen.map(([d, width, duration]) => (
              <path key={d} d={d} strokeWidth={width} pathLength={1} strokeDasharray="1 1.1" strokeDashoffset={1.02} data-d={duration} />
            ))}
          </g>
        </mask>
        <linearGradient id="yna-eclat" gradientUnits="userSpaceOnUse" x1="-500" y1="0" x2="-60" y2="140">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="yna-contour"><path d={MONOGRAM} clipRule="evenodd" /></clipPath>
      </defs>
      <g mask="url(#yna-plume)">
        <path d={MONOGRAM} fillRule="evenodd" fill="currentColor" />
      </g>
      <g clipPath="url(#yna-contour)"><rect className="yna-eclat" x="-500" y="-200" width="440" height="1123" fill="url(#yna-eclat)" /></g>
    </svg>
  )
}
