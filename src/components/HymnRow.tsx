import { Link } from 'expo-router'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { highlight } from '../lib/search'
import { LANGUAGE_LABEL } from '../lib/language'
import type { Hymn } from '../lib/types'
import { useStore } from '../lib/store'

export function HymnRow({ hymn, query = '' }: { hymn: Hymn; query?: string }) {
  const { colors } = useStore()
  return (
    <Link href={{ pathname: '/hymn/[id]', params: { id: hymn.id } }} asChild>
      <Pressable
        accessibilityRole="button"
        style={StyleSheet.flatten([styles.row, { backgroundColor: colors.surface, borderColor: colors.border }])}
      >
        <Text style={[styles.num, { color: colors.primary }]}>{hymn.number}</Text>
        <Text style={[styles.title, { color: colors.text }]}>
          {highlight(hymn.title, query).map((s, i) => (
            <Text key={i} style={s.match ? { backgroundColor: colors.accent, color: '#000' } : undefined}>
              {s.text}
            </Text>
          ))}
        </Text>
        {hymn.language && hymn.language !== 'ts' && (
          <Text style={{ color: colors.muted, fontSize: 12 }}>{LANGUAGE_LABEL[hymn.language]}</Text>
        )}
        {hymn.music && (
          <Text accessibilityLabel="Informação musical disponível" style={{ color: colors.primary }}>
            ♪
          </Text>
        )}
      </Pressable>
    </Link>
  )
}

export function HymnTile({ hymn, columns }: { hymn: Hymn; columns: number }) {
  const { colors } = useStore()
  return (
    <View style={{ width: `${100 / columns}%`, padding: 5 }}>
      <Link href={{ pathname: '/hymn/[id]', params: { id: hymn.id } }} asChild>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${hymn.number}. ${hymn.title}`}
          style={StyleSheet.flatten([styles.tile, { backgroundColor: colors.surface, borderColor: colors.border }])}
        >
          <Text style={{ color: colors.primary, fontSize: 26, fontWeight: '800' }}>{hymn.number}</Text>
          <Text numberOfLines={2} style={{ color: colors.text, fontSize: 14, textAlign: 'center' }}>
            {hymn.title}
          </Text>
          {hymn.language && hymn.language !== 'ts' && (
            <Text style={{ color: colors.muted, fontSize: 11 }}>{LANGUAGE_LABEL[hymn.language]}</Text>
          )}
        </Pressable>
      </Link>
    </View>
  )
}

export function EmptyState({ text }: { text: string }) {
  const { colors } = useStore()
  return <Text style={[styles.empty, { color: colors.muted }]}>{text}</Text>
}

export function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { colors } = useStore()
  return (
    <View style={{ padding: 12 }}>
      <TextInput
        style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
        placeholder="Número, título ou letra…"
        placeholderTextColor={colors.muted}
        accessibilityLabel="Pesquisar cânticos"
        value={value}
        onChangeText={onChange}
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  num: { fontWeight: '700', minWidth: 40, fontSize: 16 },
  title: { flex: 1, fontSize: 16 },
  tile: { minHeight: 92, borderWidth: 1, borderRadius: 14, padding: 10, alignItems: 'center', justifyContent: 'center', gap: 4 },
  empty: { textAlign: 'center', padding: 32, fontSize: 16 },
  search: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontSize: 18 },
})
