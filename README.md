# MHALAMHALA

**Tinsimu ta Mhalamhala ya Evangeli** — o hinário no telemóvel e no computador, **sem internet**.

Aplicação gratuita e de **código aberto** com os cânticos em Xitsonga (Changana), Português e Inglês, com cifras, transposição, diagramas de guitarra e teclado e, na versão para Windows, projeção de letras e leitor com rolagem automática.

> 🙏 Este projeto nasceu do amor a Cristo e aos hinários de Mhalamhala. Que sirva para louvar a Deus nas igrejas, nos ensaios e em casa.

## Sobre o autor

**Edilson Enoque** — estudante de Ciência da Computação, apaixonado por Cristo e pelos hinários de Mhalamhala. O projeto é desenvolvido por vontade própria, é aberto a toda a comunidade e **contribuições são bem-vindas** (correções de letras, cifras, ideias e código).

## Funcionalidades

### Hinário (Android, iOS e Windows)
- **235 cânticos** importados do PDF oficial, **100 % offline** (nada precisa de internet depois de instalado).
- **Idiomas:** Xitsonga, Português e Inglês, com filtro por idioma na página inicial.
- **Pesquisa** por número, título ou texto da letra, com o termo destacado nos resultados.
- **Favoritos** guardados no aparelho.
- **Navegação** anterior/seguinte dentro do cântico.
- **Letra centrada**, com estrofes e refrões bem identificados, e tamanho de letra ajustável.
- **Tema** claro, escuro ou do sistema.
- Cânticos sem título usam provisoriamente a primeira linha do coro/estrofe (marcado na app).

### Cifras (acordes)
- **Dois modos**, à escolha em cada cântico e por defeito nas Definições:
  - **Simplificado** — só acordes maiores e menores (Am7 → Am, C9 → C, G/B → G).
  - **Completo** — o acorde exatamente como foi escrito.
- **Acordes sobre a letra**, que se podem mostrar ou esconder.
- **Transposição** por semitons, com escolha entre sustenidos (#) e bemóis (♭).
- **Diagramas de guitarra** e de **teclado** para os acordes do cântico, que acompanham o modo e a transposição.
- **Editor de cifras integrado:** escreve o acorde entre colchetes antes da sílaba, por exemplo `[G]Ha [D]nkhensa`, ou toca nos acordes rápidos para os inserir no cursor. A letra original não pode ser alterada, e as cifras ficam guardadas no aparelho, separadas do catálogo.

### Definições
Aparência, tamanho da letra, modo de cifras, verificar atualizações (GitHub), partilhar a app, Sobre nós, reportar um bug, contactos (WhatsApp, Facebook, Instagram) e repor definições/favoritos.

### Só na versão para Windows
- **Projetor:** no cântico, toca em **Projetar letra** e depois em **Abrir projetor**. Abre uma janela que, se o browser permitir, vai para o **segundo ecrã/projetor**; senão arrasta-a e clica nela para ecrã inteiro. Escolhes a estrofe, avanças/recuas, tens **ecrã vazio**, tamanho da letra e fundo (verde, preto ou branco). A janela do projetor atualiza-se em tempo real.
- **Leitor com rolagem automática:** em Definições → *Ferramentas (Windows)*. Cola ou escreve qualquer texto (sermão, leitura), guarda-o, e lê com **rolagem automática**, velocidade e tamanho de letra ajustáveis. A tecla **Espaço** inicia/pausa.

## Tecnologias

Expo (React Native) + expo-router, TypeScript, AsyncStorage, react-native-svg, Vitest. A versão para computador é uma **PWA** gerada da build web do Expo (react-native-web).

## Como correr

```bash
npm install --legacy-peer-deps
npm start            # abre o Expo; lê o QR code com o Expo Go (Android/iOS)
npm test             # testes
npx tsc --noEmit     # verificação de tipos
npm run validate     # valida o catálogo de cânticos
npm run import:pdf   # regera o catálogo a partir do PDF em MHALAMHALA_documentacao_v1
```

### Android (APK)
```bash
npx eas-cli login
npx eas-cli build -p android --profile preview
```
Guarda sempre a *keystore* e aumenta `version` em `app.json` antes de cada versão.

### Windows (PWA instalável, sem .exe)
O Windows (Smart App Control) bloqueia `.exe` não assinados, por isso a versão para computador é uma **PWA**: abre no Edge/Chrome e instala-se como aplicação, com ícone próprio, janela própria e **funcionamento offline**.
```bash
npm run win:serve    # gera a build web + PWA e serve em http://localhost:5055
```
Abre `http://localhost:5055` no Edge ou Chrome e clica em **Instalar** (ícone na barra de endereço, ou ⋯ → Aplicações → Instalar este site como aplicação). Para distribuir a outros, publica a pasta `dist-web` (gerada por `npm run win:export`) num alojamento HTTPS na raiz do domínio, por exemplo Netlify, Vercel ou Cloudflare Pages.

## Configuração

Contactos e link de atualizações editam-se só em [`src/config.ts`](src/config.ts): `WHATSAPP_NUMBER`, `FACEBOOK_USER`, `INSTAGRAM_USER` e `STORE_URL` (por exemplo, a página de *Releases* do GitHub).

## Estrutura

```
app/          ecrãs (expo-router): início, pesquisa, favoritos, definições, cântico, cifras, projetor, leitor
src/lib/      cifras, transposição, catálogo, store
src/data/     catalogue.json (gerado do PDF)
public/       manifesto e service worker da PWA (Windows)
scripts/      importação do catálogo, validação e build da PWA
```

## Conteúdo e contribuições

O catálogo foi copiado fielmente do PDF e **ainda será revisto**: alguns títulos são provisórios e pode haver pequenos erros de importação. Encontrou um erro? Abra uma *issue* ou use *Reportar um bug* na app. Os acordes não são inventados: só existem os que forem escritos no editor.

## Licença

[MIT](LICENSE) © Edilson Enoque
