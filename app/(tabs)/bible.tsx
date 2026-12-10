import { Text, View } from 'react-native'
import { useStore } from '../../src/lib/store'

export default function Bible() {
  const { colors } = useStore()

  return (
    <View style={{ flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <Text style={{ color: colors.text, fontSize: 22, fontWeight: '700' }}>Bíblia</Text>
      <Text style={{ color: colors.muted, textAlign: 'center', lineHeight: 22 }}>
        A Bíblia ainda não está disponível. O texto será adicionado numa versão futura.
      </Text>
    </View>
  )
}
