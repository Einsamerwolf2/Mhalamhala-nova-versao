import { describe, expect, it } from 'vitest'
import { latestApk, releaseInfo } from './release.mjs'

const root = 'https://github.com/Einsamerwolf2/Mhalamhala-nova-versao/releases/download'
const apk = (name, tag = 'v1.0.1') => ({
  name,
  state: 'uploaded',
  browser_download_url: `${root}/${tag}/${name}`,
})

describe('download do lançamento mais recente', () => {
  it('escolhe o APK do release recebido, mesmo quando o nome muda', () => {
    expect(latestApk({ tag_name: 'v1.0.2', assets: [apk('MHALAMHALA-1.0.2.apk', 'v1.0.2')] }))
      .toBe(`${root}/v1.0.2/MHALAMHALA-1.0.2.apk`)
  })

  it('não escolhe um APK inexistente, ambíguo ou não publicado', () => {
    expect(() => latestApk({ tag_name: 'v1', assets: [] })).toThrow()
    expect(() => latestApk({ tag_name: 'v1.0.1', assets: [apk('one.apk'), apk('two.apk')] })).toThrow()
    expect(() => latestApk({ tag_name: 'v1.0.1', assets: [{ ...apk('one.apk'), state: 'new' }] })).toThrow()
  })

  it('rejeita dados inválidos e URLs que não pertençam ao release', () => {
    expect(() => latestApk(null)).toThrow()
    expect(() => latestApk({ tag_name: 'v2', assets: [apk('one.apk')] })).toThrow()
    expect(() => latestApk({ tag_name: 'v1.0.1', assets: [{ ...apk('one.apk'), browser_download_url: 'https://example.com/one.apk' }] })).toThrow()
  })

  it('apresenta a versão, a data UTC e o tamanho do APK validado', () => {
    const info = releaseInfo({
      tag_name: 'v1.0.1',
      published_at: '2026-12-11T23:30:00Z',
      assets: [{ ...apk('app.apk'), size: 25300000 }],
    })
    expect(info.url).toBe(`${root}/v1.0.1/app.apk`)
    expect(info.text).toBe('v1.0.1 · 11/12/2026 · 25,3 MB')
  })

  it('identifica metadados em falta sem impedir o download válido', () => {
    const info = releaseInfo({ tag_name: 'v1.0.1', published_at: 'inválida', assets: [apk('app.apk')] })
    expect(info.text).toBe('v1.0.1 · Data indisponível · Tamanho indisponível')
    expect(info.url).toBe(`${root}/v1.0.1/app.apk`)
  })
})
