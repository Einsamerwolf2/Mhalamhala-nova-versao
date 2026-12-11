interface UpdateApi {
  checkForUpdateAsync: () => Promise<{ isAvailable: boolean; isRollBackToEmbedded: boolean }>
  fetchUpdateAsync: () => Promise<{ isNew: boolean; isRollBackToEmbedded: boolean }>
}

export async function checkAndDownloadUpdate(api: UpdateApi): Promise<'none' | 'ready' | 'not-downloaded'> {
  const check = await api.checkForUpdateAsync()
  if (!check.isAvailable && !check.isRollBackToEmbedded) return 'none'
  const result = await api.fetchUpdateAsync()
  return result.isNew || result.isRollBackToEmbedded ? 'ready' : 'not-downloaded'
}
