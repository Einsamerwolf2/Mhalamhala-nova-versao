import Svg, { Rect, Text as SvgText } from 'react-native-svg'
import { chordNotes } from '../lib/keyboard'
import { useStore } from '../lib/store'

const WHITE = [0, 2, 4, 5, 7, 9, 11]
const BLACK: { pc: number; pos: number }[] = [
  { pc: 1, pos: 1 },
  { pc: 3, pos: 2 },
  { pc: 6, pos: 4 },
  { pc: 8, pos: 5 },
  { pc: 10, pos: 6 },
]
const KW = 14
const KH = 56

export function KeyboardNoteDiagram({ chord }: { chord: string }) {
  const { colors } = useStore()
  const notes = chordNotes(chord)
  if (!notes) return null
  const width = KW * 7
  return (
    <Svg width={width} height={KH + 18} accessibilityLabel={`Teclado ${chord}`}>
      <SvgText x={width / 2} y={12} fontSize={14} fontWeight="bold" fill={colors.primary} textAnchor="middle">
        {chord}
      </SvgText>
      {WHITE.map((pc, i) => (
        <Rect
          key={pc}
          x={i * KW}
          y={18}
          width={KW}
          height={KH}
          stroke={colors.muted}
          strokeWidth={1}
          fill={notes.includes(pc) ? colors.primary : '#FFFFFF'}
        />
      ))}
      {BLACK.map(({ pc, pos }) => (
        <Rect
          key={pc}
          x={pos * KW - KW * 0.3}
          y={18}
          width={KW * 0.6}
          height={KH * 0.6}
          fill={notes.includes(pc) ? colors.accent : '#202B2A'}
        />
      ))}
    </Svg>
  )
}
