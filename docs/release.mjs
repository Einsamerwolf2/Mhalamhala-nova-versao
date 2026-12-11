export function latestApk(release) {
  if (!release || typeof release.tag_name !== 'string' || !Array.isArray(release.assets)) {
    throw new Error('O GitHub devolveu dados de lançamento inválidos.')
  }
  const assets = release.assets.filter((asset) =>
    typeof asset?.name === 'string' && /\.apk$/i.test(asset.name) && asset.state === 'uploaded',
  )
  if (assets.length !== 1) {
    throw new Error('O lançamento mais recente não tem exatamente um APK disponível.')
  }
  const url = assets[0].browser_download_url
  const expectedPrefix = `https://github.com/Einsamerwolf2/Mhalamhala-nova-versao/releases/download/${encodeURIComponent(release.tag_name)}/`
  if (typeof url !== 'string' || !url.startsWith(expectedPrefix)) {
    throw new Error('O endereço do APK não corresponde ao lançamento esperado.')
  }
  return url
}

export function releaseInfo(release) {
  const url = latestApk(release)
  const asset = release.assets.find((item) => item?.browser_download_url === url)
  const published = typeof release.published_at === 'string' ? new Date(release.published_at) : null
  const date = published && !Number.isNaN(published.getTime())
    ? new Intl.DateTimeFormat('pt-PT', { dateStyle: 'medium', timeZone: 'UTC' }).format(published)
    : 'Data indisponível'
  const size = Number.isSafeInteger(asset?.size) && asset.size > 0
    ? `${new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 1 }).format(asset.size / 1000000)} MB`
    : 'Tamanho indisponível'
  return { url, text: `${release.tag_name} · ${date} · ${size}` }
}
