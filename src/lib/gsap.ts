import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)
// La barre d'adresse mobile ne doit pas relancer les calculs ni faire sauter la scène.
ScrollTrigger.config({ ignoreMobileResize: true })

// Un rechargement repart du haut de la page : l'entrée et ses déclencheurs restent cohérents.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

// En développement uniquement : accès console pour inspecter les animations.
if (import.meta.env.DEV) Object.assign(window, { gsap, ScrollTrigger })

export { gsap, ScrollTrigger, useGSAP }
