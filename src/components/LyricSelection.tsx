import { useState } from 'react'
import { Pressable, Share, Text, TextInput, View } from 'react-native'
import { lyricShareMessage, selectedLyrics } from '../lib/lyricSelection'
import { useStore } from '../lib/store'

export function LyricSelection({ text, fontSize, isRefrain = false }: { text: string; fontSize: number; isRefrain?: boolean }) {
  const { colors } = useStore()
  const [selection, setSelection] = useState({ start: 0, end: 0 })
  const [height, setHeight] = useState(0)
  const [message, setMessage] = useState('')
  const selected = selectedLyrics(text, selection.start, selection.end)
  const canShare = selected.trim().length > 0
  const button = { padding: 12, minHeight: 44, borderWidth: 1, borderRadius: 10, borderColor: colors.border, backgroundColor: colors.surface } as const

  const share = async () => {
    try {
      await Share.share({ message: lyricShareMessage(selected) })
      setMessage('')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível partilhar o trecho.')
    }
  }

  return (
    <View style={{ gap: 12 }}>
      <TextInput
        accessibilityLabel="Selecionar texto da letra"
        multiline
        value={text}
        onChangeText={() => {}}
        showSoftInputOnFocus={false}
        onSelectionChange={(event) => {
          setSelection(event.nativeEvent.selection)
          setMessage('')
        }}
        onContentSizeChange={(event) => setHeight(event.nativeEvent.contentSize.height)}
        style={{ color: colors.text, fontSize, lineHeight: Math.round(fontSize * 1.65), textAlign: 'center', textAlignVertical: 'top', minHeight: Math.max(height, 44), padding: 0, fontWeight: isRefrain ? '700' : '400', fontStyle: isRefrain ? 'italic' : 'normal' }}
      />
      {canShare && (
        <Pressable accessibilityRole="button" onPress={() => void share()} style={button}>
          <Text style={{ color: colors.text }}>Partilhar trecho</Text>
        </Pressable>
      )}
      {message ? <Text accessibilityLiveRegion="polite" style={{ color: colors.text }}>{message}</Text> : null}
    </View>
  )
}
