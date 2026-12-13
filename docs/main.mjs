import { releaseInfo } from './release.mjs'

const buttons = document.querySelectorAll('[data-android-download]')
const statuses = document.querySelectorAll('[data-download-status]')
const releaseDetails = document.querySelector('[data-release-info]')
const mobileNav = document.querySelector('.mobile-nav')
const api = 'https://api.github.com/repos/Einsamerwolf2/Mhalamhala-nova-versao/releases/latest'
let downloading = false
let requestId = 0

function setStatus(message) {
  statuses.forEach((status) => { status.textContent = message })
}

async function getRelease() {
  const id = ++requestId
  try {
    const response = await fetch(api, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json' } })
    if (!response.ok) throw new Error(`GitHub respondeu com erro ${response.status}.`)
    const info = releaseInfo(await response.json())
    if (id === requestId && releaseDetails) releaseDetails.textContent = info.text
    return info
  } catch (error) {
    if (id === requestId && releaseDetails) releaseDetails.textContent = 'Detalhes indisponíveis. Consulta o lançamento no GitHub.'
    throw error
  }
}

async function download(event) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return
  event.preventDefault()
  if (downloading) return
  downloading = true
  buttons.forEach((button) => button.setAttribute('aria-busy', 'true'))
  setStatus('A procurar o APK do lançamento mais recente…')
  try {
    const { url } = await getRelease()
    setStatus('A iniciar o download do APK. Consulta as transferências do teu navegador.')
    window.location.assign(url)
  } catch (error) {
    console.error('Não foi possível obter o APK mais recente:', error)
    setStatus('Não foi possível iniciar o download automático. Consulta o lançamento mais recente no GitHub e verifica o ficheiro disponível.')
  } finally {
    downloading = false
    buttons.forEach((button) => button.removeAttribute('aria-busy'))
  }
}

buttons.forEach((button) => button.addEventListener('click', download))
mobileNav?.addEventListener('click', (event) => {
  if (event.target.closest('a')) mobileNav.open = false
})
mobileNav?.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileNav.open) {
    mobileNav.open = false
    mobileNav.querySelector('summary').focus()
  }
})
if (releaseDetails) {
  releaseDetails.textContent = 'A consultar os detalhes do lançamento…'
  getRelease().catch((error) => console.error('Não foi possível consultar o lançamento:', error))
}
