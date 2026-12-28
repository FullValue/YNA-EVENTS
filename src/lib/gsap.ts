import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Flip)
// La barre d'adresse mobile ne doit pas relancer les calculs ni faire sauter la scène.
ScrollTrigger.config({ ignoreMobileResize: true })

// Un rechargement repart du haut de la page : l'entrée et ses déclencheurs restent cohérents.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

// En développement uniquement : accès console pour inspecter les animations.
if (import.meta.env.DEV) Object.assign(window, { gsap, ScrollTrigger })

export { Flip, gsap, ScrollTrigger, SplitText, useGSAP }
