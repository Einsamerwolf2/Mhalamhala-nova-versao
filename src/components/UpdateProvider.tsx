import * as Updates from 'expo-updates'
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Alert, AppState, Linking, Platform } from 'react-native'
import { APP } from '../config'
import { checkAndDownloadUpdate } from '../lib/updateCheck'

const FOREGROUND_CHECK_INTERVAL = 60 * 60 * 1000
const UpdateContext = createContext<(() => Promise<void>) | null>(null)

export function UpdateProvider({ children }: { children: ReactNode }) {
  const { isUpdatePending, downloadedUpdate, isStartupProcedureRunning, isChecking, isDownloading, lastCheckForUpdateTimeSinceRestart, checkError, downloadError } = Updates.useUpdates()
  const [appState, setAppState] = useState(AppState.currentState)
  const inFlight = useRef(false)
  const promptOpen = useRef(false)
  const dismissedUpdate = useRef<string | null>(null)
  const lastForegroundCheck = useRef<number | null>(null)
  const updateKey = downloadedUpdate
    ? `${downloadedUpdate.type}:${downloadedUpdate.updateId ?? downloadedUpdate.createdAt.toISOString()}`
    : 'pending'

  const prompt = useCallback(() => {
    if (promptOpen.current) return
    promptOpen.current = true
    Alert.alert('Atualização pronta', 'A atualização foi descarregada. Reiniciar agora para a aplicar? Guarda primeiro qualquer trabalho em curso. Se escolheres Mais tarde, será aplicada quando voltares a abrir a app.', [
      { text: 'Mais tarde', style: 'cancel', onPress: () => { dismissedUpdate.current = updateKey; promptOpen.current = false } },
      {
        text: 'Reiniciar agora',
        onPress: () => {
          dismissedUpdate.current = updateKey
          promptOpen.current = false
          void Updates.reloadAsync().catch((error: unknown) => {
            Alert.alert('Não foi possível reiniciar', error instanceof Error ? error.message : 'Tenta novamente nas definições.')
          })
        },
      },
    ], { cancelable: false })
  }, [updateKey])

  useEffect(() => {
    const subscription = AppState.addEventListener('change', setAppState)
    return () => subscription.remove()
  }, [])

  useEffect(() => {
    if (Platform.OS !== 'web' && Updates.isEnabled && isUpdatePending && appState === 'active' && dismissedUpdate.current !== updateKey) prompt()
  }, [appState, isUpdatePending, prompt, updateKey])

  useEffect(() => {
    if (checkError) console.warn('Falha ao verificar atualizações OTA.', checkError)
  }, [checkError])

  useEffect(() => {
    if (downloadError) console.warn('Falha ao descarregar uma atualização OTA.', downloadError)
  }, [downloadError])

  const check = useCallback(async (manual: boolean) => {
    if (Platform.OS === 'web') {
      if (manual) {
        try {
          await Linking.openURL(APP.storeUrl)
        } catch (error) {
          console.error('Não foi possível abrir a página de lançamentos.', error)
          if (typeof window !== 'undefined') window.alert('Não foi possível abrir a página de lançamentos.')
        }
      }
      return
    }
    if (!Updates.isEnabled) {
      if (manual) Alert.alert('Atualizações indisponíveis', 'As atualizações OTA não estão disponíveis nesta instalação. Testa numa build de lançamento compatível.')
      return
    }
    if (isUpdatePending) {
      if (manual) prompt()
      return
    }
    if (inFlight.current || isStartupProcedureRunning || isChecking || isDownloading) {
      if (manual) Alert.alert('Atualizações', 'Já está a decorrer uma verificação ou transferência. Tenta novamente dentro de momentos.')
      return
    }
    inFlight.current = true
    try {
      const result = await checkAndDownloadUpdate(Updates)
      if (manual && result === 'none') Alert.alert('Atualizações', 'Não foi encontrada uma atualização OTA compatível. Alterações nativas podem exigir uma nova instalação.')
      if (manual && result === 'not-downloaded') Alert.alert('Atualizações', 'A atualização não foi descarregada. Tenta verificar novamente.')
      if (!manual && result === 'not-downloaded') console.warn('A atualização encontrada não foi descarregada.')
    } catch (error) {
      if (manual) Alert.alert('Erro nas atualizações', 'Não foi possível verificar ou descarregar a atualização. Verifica a ligação à internet e tenta novamente.')
      console.warn('Falha ao verificar ou descarregar uma atualização OTA.', error)
    } finally {
      inFlight.current = false
    }
  }, [isChecking, isDownloading, isStartupProcedureRunning, isUpdatePending, prompt])

  useEffect(() => {
    if (Platform.OS === 'web' || !Updates.isEnabled) return
    if (lastForegroundCheck.current === null) lastForegroundCheck.current = Date.now()
    let previous = AppState.currentState
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active' && previous !== 'active') {
        const now = Date.now()
        const lastCheck = Math.max(lastForegroundCheck.current ?? 0, lastCheckForUpdateTimeSinceRestart?.getTime() ?? 0)
        if (now - lastCheck >= FOREGROUND_CHECK_INTERVAL) {
          lastForegroundCheck.current = now
          void check(false)
        }
      }
      previous = next
    })
    return () => subscription.remove()
  }, [check, lastCheckForUpdateTimeSinceRestart])

  const checkManually = useCallback(() => check(true), [check])
  return <UpdateContext.Provider value={checkManually}>{children}</UpdateContext.Provider>
}

export function useUpdateCheck() {
  const check = useContext(UpdateContext)
  if (!check) throw new Error('UpdateProvider em falta.')
  return check
}
