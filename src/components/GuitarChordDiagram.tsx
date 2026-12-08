import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg'
import { guitarShape } from '../lib/guitar'
import { useStore } from '../lib/store'

const W = 90
const H = 110
const LEFT = 14
const TOP = 26
const GAP = 14
const ROW = 16

export function GuitarChordDiagram({ chord }: { chord: string }) {
  const { colors } = useStore()
  const shape = guitarShape(chord)
  if (!shape) return null
  const fretted = shape.frets.filter((f) => f > 0)
  const maxFret = Math.max(0, ...fretted)
  const base = maxFret > 5 ? Math.min(...fretted) : 1
  return (
    <Svg width={W} height={H} accessibilityLabel={`Diagrama de guitarra ${chord}`}>
      <SvgText x={W / 2} y={12} fontSize={14} fontWeight="bold" fill={colors.primary} textAnchor="middle">
        {chord}
      </SvgText>
      {base === 1 && <Rect x={LEFT} y={TOP - 2} width={GAP * 5} height={3} fill={colors.text} />}
      {base > 1 && (
        <SvgText x={2} y={TOP + ROW * 0.7} fontSize={10} fill={colors.muted}>{base}</SvgText>
      )}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Line key={`s${i}`} x1={LEFT + i * GAP} y1={TOP} x2={LEFT + i * GAP} y2={TOP + ROW * 5} stroke={colors.muted} strokeWidth={1} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Line key={`f${i}`} x1={LEFT} y1={TOP + i * ROW} x2={LEFT + GAP * 5} y2={TOP + i * ROW} stroke={colors.muted} strokeWidth={1} />
      ))}
      {shape.frets.map((f, i) => {
        const x = LEFT + i * GAP
        if (f < 0) return <SvgText key={i} x={x} y={TOP - 6} fontSize={10} fill={colors.muted} textAnchor="middle">×</SvgText>
        if (f === 0) return <Circle key={i} cx={x} cy={TOP - 8} r={3} stroke={colors.muted} strokeWidth={1} fill="none" />
        return <Circle key={i} cx={x} cy={TOP + (f - base + 0.5) * ROW} r={5} fill={colors.primary} />
      })}
    </Svg>
  )
}
