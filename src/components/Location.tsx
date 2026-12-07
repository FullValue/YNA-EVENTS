import type { ReactNode } from 'react'
import { location } from '../content/site'
import { QuoteLink } from './QuoteLink'

type FamilyId = (typeof location.families)[number]['id']

/** Silhouettes de l'inventaire, dessinées au trait dans un cadre 200 × 220. */
const silhouettes: Record<FamilyId, ReactNode> = {
  vaisselle: (
    <>
      <ellipse cx="92" cy="178" rx="66" ry="15" className="fill-white" />
      <ellipse cx="92" cy="168" rx="58" ry="13" className="fill-white" />
      <ellipse cx="92" cy="159" rx="50" ry="11" className="fill-white" />
      <ellipse cx="92" cy="157" rx="30" ry="6" className="fill-none" />
      <path d="M146,58C144,92 150,108 164,110C178,108 184,92 182,58Z" className="fill-tint" />
      <path d="M164,110V176M148,180C154,174 174,174 180,180" className="fill-none" />
      <path d="M149,82C158,88 172,88 181,80" className="fill-none" />
      <path d="M26,66V104C26,112 36,112 36,104V66M31,66V190" className="fill-none" />
      <path d="M52,190V66C62,74 64,104 52,118" className="fill-none" />
    </>
  ),
  housses: (
    <>
      <path d="M56,200L64,60Q100,34 136,60L144,200Z" className="fill-white" />
      <path d="M78,200L82,118M122,200L118,118M100,200V124" className="fill-none thin" />
      <path d="M62,104H138L139,122H61Z" className="fill-tint" />
      <path d="M100,113L74,98V130ZM100,113L126,98V130Z" className="fill-tint" />
      <path d="M100,113L88,168L98,164ZM100,113L114,164L104,162Z" className="fill-tint" />
      <circle cx="100" cy="113" r="7" className="fill-white" />
    </>
  ),
  tables: (
    <>
      <path d="M26,92H174L194,118H6Z" className="fill-white" />
      <path d="M6,118H194V130H6Z" className="fill-tint" />
      <path d="M16,130V200M184,130V200M44,130V184M156,130V184" className="fill-none" />
      <path d="M16,172H184M44,160H156" className="fill-none thin" />
      <path d="M60,104H140" className="fill-none thin" />
    </>
  ),
  nappes: (
    <>
      <path d="M22,70H112L122,86H12Z" className="fill-white" />
      <path d="M12,86H122V150C108,156 100,146 86,152C72,158 62,146 48,152C36,157 24,150 12,154Z" className="fill-tint" />
      <path d="M40,90V148M68,90V146M96,90V148" className="fill-none thin" />
      <ellipse cx="138" cy="122" rx="52" ry="13" className="fill-white" />
      <path d="M86,122C84,160 80,186 78,198C92,208 104,196 118,204C132,210 146,198 160,204C174,208 186,200 198,198C196,186 192,160 190,122C176,138 100,138 86,122Z" className="fill-white" />
      <path d="M108,134C106,160 104,184 102,200M138,136V204M168,134C170,160 172,184 176,200" className="fill-none thin" />
    </>
  ),
}

type Props = { variant: 'home' | 'page' }

export function Location({ variant }: Props) {
  const home = variant === 'home'
  const H = home ? 'h3' : 'h2'
  return (
    <section id="location" className={`rental rental--${variant}`} aria-label={location.eyebrow}>
      <div className="wrap">
        {home && (
        <header className="section-head">
            <p className="eyebrow" data-reveal="rise">
              {location.eyebrow}
            </p>
            <h2 id="location-title" className="section-title" data-reveal="rise">
              {location.title}
            </h2>
          </header>
        )}

        <ul className="rental__grid">
          {location.families.map((family) => (
            <li key={family.id} className="rental__item">
              <div className="arch-frame rental__niche" data-reveal="arch">
                <div className="arch-frame__inner">
                  <svg className="rental__art" viewBox="0 0 200 220" aria-hidden="true" focusable="false" data-reveal="draw">
                    {silhouettes[family.id]}
                  </svg>
                </div>
              </div>
              <H>{family.label}</H>
            </li>
          ))}
        </ul>

        <div className="rental__cta">
          <p data-reveal="rise">{location.text}</p>
          <QuoteLink />
        </div>
      </div>
    </section>
  )
}
