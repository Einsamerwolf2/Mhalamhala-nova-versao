// Contact links. Fill in ONLY the three values below; every link in the app is built from them.
const WHATSAPP_NUMBER = '258833077378' // country code + number, digits only (e.g. 258841234567)
const FACEBOOK_USER = 'einsamer.wolf.7564' // facebook.com/<this>
const INSTAGRAM_USER = 'edilson.enoque' // instagram.com/<this>
// Page where users get new versions. For now: your GitHub Releases page, e.g.
// 'https://github.com/<utilizador>/<repositorio>/releases/latest'. Leave empty until it exists.
const REPO = 'https://github.com/Einsamerwolf2/Mhalamhala-nova-versao'
const STORE_URL = `${REPO}/releases/latest`

export const APP = {
  storeUrl: STORE_URL,
  repoUrl: REPO,
  issuesUrl: `${REPO}/issues`,
  shareMessage: 'MHALAMHALA – Tinsimu ta Mhalamhala ya Evangeli, o hinário no teu telemóvel, sem internet.',
}

export const CONTACT = {
  bugReportUrl: `https://wa.me/${WHATSAPP_NUMBER}?text=`, // the app appends the pre-filled message
  facebook: `https://facebook.com/${FACEBOOK_USER}`,
  instagram: `https://instagram.com/${INSTAGRAM_USER}`,
  whatsapp: `https://wa.me/${WHATSAPP_NUMBER}`,
}
