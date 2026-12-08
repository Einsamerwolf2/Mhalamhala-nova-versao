import { Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { CONTACT } from '../config'
import { useStore } from '../lib/store'

export function HymnFooter({ hymnNumber }: { hymnNumber: number }) {
  const { colors } = useStore()
  const open = (url: string) => void Linking.openURL(url).catch(() => undefined)
  const report = `${CONTACT.bugReportUrl}${encodeURIComponent(`Bug no MHALAMHALA, cântico ${hymnNumber}: `)}`
  return (
    <View style={[styles.box, { borderColor: colors.border }]}>
      <Pressable accessibilityRole="link" onPress={() => open(report)} style={styles.link}>
        <Text style={{ color: colors.primary, fontSize: 16 }}>🐞 Reportar um bug</Text>
      </Pressable>
      <Text style={{ color: colors.muted }}>Encontre-me em:</Text>
      <View style={styles.social}>
        {([['Facebook', CONTACT.facebook], ['Instagram', CONTACT.instagram], ['WhatsApp', CONTACT.whatsapp]] as const).map(([label, url]) => (
          <Pressable key={label} accessibilityRole="link" onPress={() => open(url)} style={styles.link}>
            <Text style={{ color: colors.primary, fontSize: 16 }}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  box: { marginTop: 24, paddingTop: 12, borderTopWidth: 1, gap: 4 },
  social: { flexDirection: 'row', gap: 20, flexWrap: 'wrap' },
  link: { minHeight: 44, justifyContent: 'center' },
})
