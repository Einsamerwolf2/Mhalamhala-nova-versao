import Svg, { Path, Rect } from 'react-native-svg'
import { Pressable, Text, View } from 'react-native'
import { highlightColors, type HighlightColor } from '../lib/lyricHighlights'
import { useStore } from '../lib/store'

type Props = {
  heading: string
  selectionLabel: string
  activeColors: HighlightColor[]
  actionMessage: string
  bottomInset: number
  onClear: () => void
  onMark: (color: HighlightColor | null) => void
  onCopy: () => void
  onShare: () => void
  onSelectPart?: () => void
}

export function SelectionActionPanel({
  heading,
  selectionLabel,
  activeColors,
  actionMessage,
  bottomInset,
  onClear,
  onMark,
  onCopy,
  onShare,
  onSelectPart,
}: Props) {
  const { colors } = useStore()
  const actions = [
    { label: 'Copiar', action: onCopy, icon: 'copy' },
    { label: 'Partilhar', action: onShare, icon: 'share' },
    { label: 'Remover marcação', action: () => onMark(null), icon: 'remove' },
  ] as const

  return (
    <View style={{ padding: 12, marginBottom: bottomInset, gap: 10, borderWidth: 1, borderColor: colors.border, borderTopWidth: 3, borderTopColor: colors.accent, borderRadius: 16, backgroundColor: colors.surface }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={2} style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>{heading}</Text>
          <Text style={{ color: colors.muted, fontSize: 12 }}>{selectionLabel}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Limpar seleção" onPress={onClear}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.background }}>
          <Text style={{ color: colors.text, fontSize: 24 }}>×</Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderRadius: 12, backgroundColor: colors.background }}>
        {(Object.keys(highlightColors) as HighlightColor[]).map((color) => {
          const active = activeColors.includes(color)
          return (
            <Pressable key={color} accessibilityRole="button" accessibilityLabel={`Marcar em ${color}`} accessibilityState={{ selected: active }} onPress={() => onMark(color)}
              style={{ minWidth: 44, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: highlightColors[color].background, borderWidth: active ? 3 : 1, borderColor: active ? colors.primary : colors.border }} />
            </Pressable>
          )
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {actions.map(({ label, action, icon }) => (
          <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} onPress={action}
            style={{ flex: 1, minHeight: 64, padding: 6, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 12, backgroundColor: colors.background }}>
            <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              {icon === 'copy' ? <><Rect x={8} y={7} width={11} height={14} rx={2} /><Path d="M16 7V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h1" /></>
                : icon === 'share' ? <><Path d="M12 15V3m-4 4 4-4 4 4" /><Path d="M5 12v6a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-6" /></>
                  : <><Path d="m4 15 8-8 7 7-6 6H8l-4-4a1 1 0 0 1 0-1Z" /><Path d="m9 10 7 7M13 20h7" /></>}
            </Svg>
            <Text numberOfLines={2} style={{ color: colors.text, fontSize: 12, fontWeight: '600', textAlign: 'center' }}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {onSelectPart && (
        <Pressable accessibilityRole="button" onPress={onSelectPart}
          style={{ minHeight: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.text, fontSize: 14 }}>Selecionar parte</Text>
        </Pressable>
      )}
      {actionMessage ? <Text accessibilityLiveRegion="polite" style={{ color: colors.text, textAlign: 'center' }}>{actionMessage}</Text> : null}
    </View>
  )
}
