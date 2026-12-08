import { StyleSheet, Text, View } from 'react-native'
import { parseChordLine, displayChord, type ChordMode } from '../lib/chords'
import { useStore } from '../lib/store'

interface Props {
  text: string // lyrics, optionally with [chord] markers
  semitones: number
  preferFlats: boolean
  showChords: boolean
  mode: ChordMode
  fontSize: number
}

export function ChordLyrics({ text, semitones, preferFlats, showChords, mode, fontSize }: Props) {
  const { colors } = useStore()
  const lh = Math.round(fontSize * 1.65)
  return (
    <View>
      {text.split('\n').map((line, i) => {
        const segs = parseChordLine(line)
        if (!showChords || segs.every((s) => !s.chord)) {
          return (
            <Text key={i} style={{ color: colors.text, fontSize, lineHeight: lh, textAlign: 'center' }}>
              {segs.map((s) => s.text).join('')}
            </Text>
          )
        }
        return (
          <View key={i} style={styles.line}>
            {segs.map((s, j) => (
              <View key={j}>
                <Text style={{ color: colors.primary, fontWeight: '700', fontSize: fontSize - 2, lineHeight: lh }}>
                  {s.chord ? displayChord(s.chord, semitones, semitones === 0 ? undefined : preferFlats, mode) : ' '}
                </Text>
                <Text style={{ color: colors.text, fontSize, lineHeight: lh }}>{s.text || ' '}</Text>
              </View>
            ))}
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({ line: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 2 } })
