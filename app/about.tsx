import Constants from 'expo-constants'
import { Image, Linking, Pressable, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { APP, CONTACT } from '../src/config'
import { catalogue } from '../src/lib/catalogue'
import { useStore } from '../src/lib/store'

export default function About() {
  const { colors } = useStore()
  const insets = useSafeAreaInsets()
  const open = (url: string) => void Linking.openURL(url).catch(() => undefined)
  const links = [
    ['WhatsApp', CONTACT.whatsapp],
    ['Facebook', CONTACT.facebook],
    ['Instagram', CONTACT.instagram],
    ['Código-fonte no GitHub', APP.repoUrl],
    ['Reportar um erro (GitHub)', APP.issuesUrl],
  ] as const

  return (
    <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 24 + insets.bottom, alignItems: 'center', gap: 12 }}>
      <Image source={require('../assets/icon.png')} style={{ width: 96, height: 96, borderRadius: 22 }} />
      <Text style={{ color: colors.text, fontSize: 24, fontWeight: '700' }}>MHALAMHALA</Text>
      <Text style={{ color: colors.muted }}>Versão {Constants.expoConfig?.version ?? '—'}</Text>
      <Text style={{ color: colors.text, fontSize: 16, lineHeight: 24, textAlign: 'center' }}>
        Tinsimu ta Mhalamhala ya Evangeli. Um hinário simples e offline, com {catalogue.hymns.length} cânticos em
        Xitsonga, Português e English, pesquisa por número, título ou letra, favoritos e leitura confortável.
      </Text>
      <Text style={{ color: colors.muted, textAlign: 'center', lineHeight: 20 }}>
        Funciona sem internet e não recolhe dados pessoais. O conteúdo ainda está em revisão; se encontrares algum
        erro, ajuda-nos a corrigi-lo.
      </Text>
      <Text style={{ color: colors.muted, textAlign: 'center', lineHeight: 20 }}>
        Origem do conteúdo: as letras foram copiadas do hinário «Tinsimu ta Mhalamhala ya Evangeli» (Assembleia de
        Deus em Moçambique, IEADM), a partir de um PDF do hinário, e ainda estão em revisão. Os direitos das letras
        pertencem aos seus autores e à igreja; esta app é gratuita e sem fins lucrativos.
      </Text>
      <Text style={{ color: colors.muted, textAlign: 'center', lineHeight: 20 }}>
        Projeto de código aberto (licença MIT) criado por Edilson Enoque, estudante de Ciência da Computação,
        apaixonado por Cristo e pelos hinários de Mhalamhala.
      </Text>
      <View style={{ width: '100%', gap: 8, marginTop: 12 }}>
        {links.map(([label, url]) => (
          <Pressable
            key={label}
            accessibilityRole="link"
            onPress={() => open(url)}
            style={{ minHeight: 48, borderWidth: 1, borderRadius: 12, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: colors.primary, fontSize: 16 }}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  )
}
