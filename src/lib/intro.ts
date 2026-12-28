/** L'arrivée sur le site : le préchargeur prévient le reste de la page quand il laisse la place. */
let opened = false
const waiting = new Set<() => void>()

export const introOpened = () => opened

export function openIntro() {
  if (opened) return
  opened = true
  document.documentElement.classList.remove('intro')
  for (const notify of waiting) notify()
  waiting.clear()
}

/** Appelle `run` à l'ouverture (tout de suite si elle a déjà eu lieu). Renvoie l'annulation. */
export function onIntro(run: () => void) {
  if (opened) {
    run()
    return () => {}
  }
  waiting.add(run)
  return () => { waiting.delete(run) }
}
