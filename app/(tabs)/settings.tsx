import Constants from 'expo-constants'
import { useRouter } from 'expo-router'
import * as Updates from 'expo-updates'
import { Alert, Linking, Pressable, ScrollView, Share, StyleSheet, Switch, Text, View } from 'react-native'
import { APP, CONTACT } from '../../src/config'
import { catalogue } from '../../src/lib/catalogue'
import { isDesktop } from '../../src/lib/desktop'
import { defaultSettings, useStore } from '../../src/lib/store'
import type { Settings } from '../../src/lib/types'

function Choice<T extends string | number>({ options, value, onSelect }: { options: { v: T; label: string }[]; value: T; onSelect: (v: T) => void }) {
  const { colors } = useStore()
  return (
    <View style={styles.choices}>
      {options.map((o) => (
        <Pressable
          key={String(o.v)}
          accessibilityRole="button"
          accessibilityState={{ selected: o.v === value }}
          onPress={() => onSelect(o.v)}
          style={[styles.chip, { borderColor: colors.border, backgroundColor: o.v === value ? colors.primary : colors.surface }]}
        >
          <Text style={{ color: o.v === value ? '#fff' : colors.text }}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  )
}

export default function SettingsScreen() {
  const { settings, updateSettings, colors, favorites, clearFavorites } = useStore()
  const router = useRouter()
  const version = Constants.expoConfig?.version ?? '—'
  const open = (url: string) => void Linking.openURL(url).catch(() => undefined)

  const share = () =>
    void Share.share({ message: `${APP.shareMessage}${APP.storeUrl ? `\n${APP.storeUrl}` : ''}` }).catch(() => undefined)

  const update = async () => {
    if (Updates.isEnabled) {
      try {
        const r = await Updates.checkForUpdateAsync()
        if (r.isAvailable) {
          await Updates.fetchUpdateAsync()
          Alert.alert('Atualização pronta', 'A reiniciar para aplicar a atualização.', [
            { text: 'OK', onPress: () => void Updates.reloadAsync() },
          ])
          return
        }
      } catch {
        // offline or no update channel: fall through to the releases page
      }
    }
    Alert.alert('Atualizações', `Está a usar a versão ${version}. Para ver se há uma versão nova da app, abre a página de lançamentos.`, [
      { text: 'Fechar', style: 'cancel' },
      { text: 'Abrir página', onPress: () => open(APP.storeUrl) },
    ])
  }

  const resetAll = () =>
    Alert.alert('Repor definições', 'Voltar às definições originais? Os favoritos não são apagados.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Repor', onPress: () => updateSettings(defaultSettings) },
    ])

  const confirmClear = () =>
    Alert.alert('Limpar favoritos', `Remover os ${favorites.length} favoritos?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Limpar', style: 'destructive', onPress: clearFavorites },
    ])

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: 48, maxWidth: 800, width: '100%', alignSelf: 'center' }}>
      <Text style={[styles.section, { color: colors.primary }]}>Aparência</Text>
      <Text style={[styles.label, { color: colors.text }]}>Tema</Text>
      <Choice<Settings['theme']>
        value={settings.theme}
        onSelect={(theme) => updateSettings({ theme })}
        options={[{ v: 'system', label: 'Sistema' }, { v: 'light', label: 'Claro' }, { v: 'dark', label: 'Escuro' }]}
      />
      <Text style={[styles.label, { color: colors.text }]}>Tamanho da letra</Text>
      <Choice<number>
        value={settings.fontSize}
        onSelect={(fontSize) => updateSettings({ fontSize })}
        options={[16, 18, 20, 22, 24].map((v) => ({ v, label: `${v}` }))}
      />
      <View style={styles.switchRow}>
        <Text style={[styles.label, { color: colors.text }]}>Mostrar acordes por defeito</Text>
        <Switch value={settings.showChords} onValueChange={(showChords) => updateSettings({ showChords })} />
      </View>
      <Text style={[styles.label, { color: colors.text }]}>Cifras</Text>
      <Choice<Settings['chordMode']>
        value={settings.chordMode}
        onSelect={(chordMode) => updateSettings({ chordMode })}
        options={[{ v: 'simple', label: 'Simplificado' }, { v: 'full', label: 'Completo' }]}
      />

      {isDesktop() && (
        <>
          <Text style={[styles.section, { color: colors.primary }]}>Ferramentas (Windows)</Text>
          <Item label="Leitor com rolagem automática" onPress={() => router.push('/reader')} />
        </>
      )}

      <Text style={[styles.section, { color: colors.primary }]}>Aplicação</Text>
      <Item label="Verificar atualizações" hint={`Versão ${version}`} onPress={update} />
      <Item label="Partilhar a aplicação" onPress={share} />
      <Item label="Sobre nós" onPress={() => router.push('/about')} />

      <Text style={[styles.section, { color: colors.primary }]}>Ajuda e contacto</Text>
      <Item
        label="Reportar um bug"
        onPress={() => open(`${CONTACT.bugReportUrl}${encodeURIComponent('Bug no MHALAMHALA: ')}`)}
      />
      <Item label="WhatsApp" onPress={() => open(CONTACT.whatsapp)} />
      <Item label="Facebook" onPress={() => open(CONTACT.facebook)} />
      <Item label="Instagram" onPress={() => open(CONTACT.instagram)} />

      <Text style={[styles.section, { color: colors.primary }]}>Dados</Text>
      <Item label="Repor definições" onPress={resetAll} />
      <Item label="Limpar favoritos" hint={`${favorites.length} guardados`} onPress={confirmClear} disabled={!favorites.length} />

      <Text style={{ color: colors.muted, marginTop: 24, textAlign: 'center' }}>
        {catalogue.hymns.length} cânticos · catálogo {catalogue.catalogueVersion} · v{version}
      </Text>
    </ScrollView>
  )
}

function Item({ label, hint, onPress, disabled }: { label: string; hint?: string; onPress: () => void; disabled?: boolean }) {
  const { colors } = useStore()
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.item, { backgroundColor: colors.surface, borderColor: colors.border, opacity: disabled ? 0.5 : 1 }]}
    >
      <Text style={{ color: colors.text, fontSize: 16, flex: 1 }}>{label}</Text>
      {hint ? <Text style={{ color: colors.muted, fontSize: 13 }}>{hint}</Text> : null}
      <Text style={{ color: colors.muted, fontSize: 20 }}>›</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  section: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', marginTop: 20 },
  item: { minHeight: 52, paddingHorizontal: 14, borderWidth: 1, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 16, marginTop: 12 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, minWidth: 56, paddingHorizontal: 14, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52 },
})
