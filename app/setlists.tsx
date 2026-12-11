import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { hymnById, searchIndex } from '../src/lib/catalogue'
import { search } from '../src/lib/search'
import { useStore } from '../src/lib/store'

export default function SetlistsScreen() {
  const { colors, setlists, createSetlist, deleteSetlist, updateSetlist } = useStore()
  const [name, setName] = useState('')
  const [selectedId, setSelectedId] = useState<string>()
  const [query, setQuery] = useState('')
  const [nameError, setNameError] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const selected = setlists.find((list) => list.id === selectedId)
  const results = search(searchIndex, query).slice(0, 15)
  const button = { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 10, padding: 12, minHeight: 44 } as const

  const create = () => {
    const trimmed = name.trim()
    if (!trimmed) return setNameError(true)
    setSelectedId(createSetlist(trimmed))
    setName('')
    setNameError(false)
    setConfirmDelete(false)
    setQuery('')
  }
  const removeList = () => {
    if (!selected) return
    deleteSetlist(selected.id)
    setSelectedId(undefined)
    setQuery('')
    setConfirmDelete(false)
  }
  const move = (index: number, direction: number) => {
    if (!selected) return
    const target = index + direction
    if (target < 0 || target >= selected.hymnIds.length) return
    const ids = [...selected.hymnIds]
    ;[ids[index], ids[target]] = [ids[target], ids[index]]
    updateSetlist(selected.id, ids)
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 24 + insets.bottom, gap: 12, maxWidth: 800, width: '100%', alignSelf: 'center' }}>
      <Text style={{ color: colors.muted }}>As listas ficam guardadas neste aparelho.</Text>
      <TextInput value={name} onChangeText={setName} placeholder="Nome da nova lista" placeholderTextColor={colors.muted} accessibilityLabel="Nome da nova lista" maxLength={80}
        style={{ ...button, color: colors.text }} />
      {nameError && <Text style={{ color: colors.text }}>Escreve um nome para a lista.</Text>}
      <Pressable accessibilityRole="button" onPress={create} style={button}><Text style={{ color: colors.primary }}>Criar lista</Text></Pressable>
      {setlists.map((list) => (
        <Pressable key={list.id} accessibilityRole="button" accessibilityState={{ selected: list.id === selectedId }}
          onPress={() => { setSelectedId(list.id); setQuery(''); setConfirmDelete(false) }}
          style={{ ...button, backgroundColor: list.id === selectedId ? colors.primary : colors.surface }}>
          <Text style={{ color: list.id === selectedId ? '#fff' : colors.text }}>{list.name} · {list.hymnIds.length} cânticos</Text>
        </Pressable>
      ))}
      {selected && (
        <>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700' }}>{selected.name}</Text>
          {selected.hymnIds.length === 0 && <Text style={{ color: colors.muted }}>Pesquisa um cântico abaixo para o adicionar.</Text>}
          {selected.hymnIds.map((id, index) => {
            const hymn = hymnById(id)
            return (
              <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Pressable accessibilityRole="button" onPress={() => hymn && router.push({ pathname: '/hymn/[id]', params: { id } })} style={{ ...button, flex: 1 }}>
                  <Text style={{ color: colors.text }}>{hymn ? `${hymn.number}. ${hymn.title}` : `Cântico indisponível: ${id}`}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="Subir cântico" disabled={index === 0} onPress={() => move(index, -1)} style={{ ...button, opacity: index === 0 ? 0.4 : 1 }}><Text style={{ color: colors.text }}>↑</Text></Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="Descer cântico" disabled={index === selected.hymnIds.length - 1} onPress={() => move(index, 1)} style={{ ...button, opacity: index === selected.hymnIds.length - 1 ? 0.4 : 1 }}><Text style={{ color: colors.text }}>↓</Text></Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="Remover cântico da lista" onPress={() => updateSetlist(selected.id, selected.hymnIds.filter((hymnId) => hymnId !== id))} style={button}><Text style={{ color: colors.text }}>✕</Text></Pressable>
              </View>
            )
          })}
          <TextInput value={query} onChangeText={setQuery} placeholder="Pesquisar cântico para adicionar" placeholderTextColor={colors.muted} accessibilityLabel="Pesquisar cântico para adicionar" style={{ ...button, color: colors.text }} />
          {query.trim() !== '' && results.length === 0 && <Text style={{ color: colors.muted }}>Nenhum cântico encontrado.</Text>}
          {results.map((hymn) => {
            const added = selected.hymnIds.includes(hymn.id)
            return <Pressable key={hymn.id} accessibilityRole="button" disabled={added} onPress={() => { updateSetlist(selected.id, [...selected.hymnIds, hymn.id]); setQuery('') }} style={{ ...button, opacity: added ? 0.5 : 1 }}><Text style={{ color: colors.text }}>{hymn.number}. {hymn.title} {added ? '✓' : '+'}</Text></Pressable>
          })}
          {confirmDelete ? (
            <View style={{ gap: 8 }}>
              <Text style={{ color: colors.text }}>Apagar a lista &quot;{selected.name}&quot;?</Text>
              <Pressable accessibilityRole="button" onPress={removeList} style={button}><Text style={{ color: colors.text }}>Confirmar exclusão</Text></Pressable>
              <Pressable accessibilityRole="button" onPress={() => setConfirmDelete(false)} style={button}><Text style={{ color: colors.text }}>Cancelar</Text></Pressable>
            </View>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => setConfirmDelete(true)} style={button}><Text style={{ color: colors.text }}>Apagar esta lista</Text></Pressable>
          )}
        </>
      )}
    </ScrollView>
  )
}
