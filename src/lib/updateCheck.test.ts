import { describe, expect, it, vi } from 'vitest'
import { checkAndDownloadUpdate } from './updateCheck'

describe('atualizações OTA', () => {
  it('não descarrega quando não há atualização', async () => {
    const fetch = vi.fn()
    const result = await checkAndDownloadUpdate({ checkForUpdateAsync: async () => ({ isAvailable: false, isRollBackToEmbedded: false }), fetchUpdateAsync: fetch })
    expect(result).toBe('none')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('descarrega atualizações e instruções de recuperação', async () => {
    for (const rollback of [false, true]) {
      const result = await checkAndDownloadUpdate({
        checkForUpdateAsync: async () => ({ isAvailable: !rollback, isRollBackToEmbedded: rollback }),
        fetchUpdateAsync: async () => ({ isNew: !rollback, isRollBackToEmbedded: rollback }),
      })
      expect(result).toBe('ready')
    }
  })

  it('não apresenta sucesso quando não houve download e propaga erros', async () => {
    const check = async () => ({ isAvailable: true, isRollBackToEmbedded: false })
    expect(await checkAndDownloadUpdate({ checkForUpdateAsync: check, fetchUpdateAsync: async () => ({ isNew: false, isRollBackToEmbedded: false }) })).toBe('not-downloaded')
    await expect(checkAndDownloadUpdate({ checkForUpdateAsync: check, fetchUpdateAsync: async () => { throw new Error('offline') } })).rejects.toThrow('offline')
  })
})
