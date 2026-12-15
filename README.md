# Mhalamhala

**Tinsimu ta Mhalamhala ya Evangeli** — o hinário no telemóvel e no computador, **sem internet**.

Aplicação gratuita e de **código aberto** com os cânticos em Xitsonga (Changana), Português e Inglês, com cifras, transposição, diagramas de guitarra e teclado e, na versão para Windows, projeção de letras e leitor com rolagem automática.

> 🙏 Este projeto nasceu do amor a Cristo e aos hinários de Mhalamhala. Que sirva para louvar a Deus nas igrejas, nos ensaios e em casa.

## Sobre o autor

**Edilson Enoque** — estudante de Ciência da Computação, apaixonado por Cristo e pelos hinários de Mhalamhala. O projeto é desenvolvido por vontade própria, é aberto a toda a comunidade e **contribuições são bem-vindas** (correções de letras, cifras, ideias e código).

## Funcionalidades

### Hinário (Android, iOS e Windows)
- **235 cânticos** importados do PDF oficial, **100 % offline** (nada precisa de internet depois de instalado).
- **Idiomas:** Xitsonga, Português e Inglês, com filtro por idioma na página inicial.
- **Pesquisa rápida** por número ou início do título no hinário; pesquisa global por número, título, texto da letra, livro ou capítulo.
- **Favoritos** guardados no aparelho, disponíveis em Definições → Favoritos.
- **Cânticos recentes:** os três últimos ficam disponíveis no início.
- **Listas de culto:** em Favoritos → Listas de culto, cria listas locais, adiciona, remove e reordena cânticos.
- **Navegação** anterior/seguinte dentro do cântico.
- **Transições suaves** entre separadores e ecrãs; a preferência de movimento reduzido do sistema desativa as animações.
- **Letra centrada**, separada em estrofes, e tamanho de letra ajustável. Coros identificados são destacados em negrito e itálico; a identificação do coro do cântico 7 é provisória e os restantes ainda precisam de revisão.
- **Selecionar letra:** toca numa ou mais estrofes ou refrões para copiar, partilhar ou guardar uma marcação colorida no aparelho. Toca novamente para retirar um trecho da seleção; após marcar, a seleção mantém-se até ser alterada ou limpa. O texto é partilhado pela ordem da letra. Para selecionar apenas parte de um bloco, escolhe **Selecionar parte** e mantém o texto pressionado. A partilha da app inclui o nome Mhalamhala; a partilha pelo menu nativo pode não o acrescentar. Respeita os direitos aplicáveis às letras. As marcações não estão incluídas na cópia de cifras.
- **Tema** claro, escuro ou do sistema.
- Cânticos sem título usam provisoriamente a primeira linha do coro/estrofe (marcado na app).
- O separador **Bíblia** apresenta os 66 livros e os respetivos capítulos do Antigo e do Novo Testamento em Xitsonga, com pesquisa de livros e capítulos e visualização em lista ou grelha. Há texto offline em **Genesa, Eksoda, Levhitika, Tinhlayo, Duteronoma, Yoxuwa, Vaavanyisi, Rhuti, I Samiele, II Samiele, I Tihosi e II Tihosi**, sujeito a revisão. Podes adicionar manualmente os restantes textos bíblicos. A pesquisa global encontra palavras e frases nos livros que já têm texto (até 50 resultados apresentados). Toca nos versículos para selecionar ou retirar da seleção; o painel permite copiar, partilhar pela ordem original e guardar ou remover marcações coloridas no aparelho. Após marcar, a seleção mantém-se até ser alterada ou limpa no botão ×; as marcações não estão incluídas na cópia de cifras. A extração e a revisão dos textos ainda precisam de verificação humana. As traduções dos cânticos para português ainda não estão disponíveis.

Para adicionar texto autorizado, usa o mesmo formato JSON em todos os livros. Os 12 livros indicados acima têm ficheiros próprios em `src/data/`. Para os outros 54 livros, edita `src/data/otherBibleTexts.json`: cada chave é o nome do livro tal como aparece na app e o valor é a lista dos seus capítulos. Substitui `[]` pelo conteúdo de um dos restantes livros, por exemplo:

```json
{
  "Ezra": [
    {
      "number": 1,
      "sections": [
        { "title": "Título de exemplo" },
        { "number": "1", "text": "Texto do primeiro versículo." },
        { "number": "2", "text": "Texto do segundo versículo." }
      ]
    }
  ],
  "Nehemiya": []
}
```

Cada capítulo usa `number` e `sections`; cada secção é um título (`{ "title": "..." }`) ou um versículo (`{ "number": "1", "text": "..." }`). `continuation: true` é opcional quando o texto de um versículo continua depois de um título ou de uma quebra. Uma tradução portuguesa revista pode ser guardada no campo opcional `translation` do versículo; o botão de tradução mostra esse texto por baixo do original, em itálico. Se ainda não houver traduções, a app informa que não estão disponíveis. Repete a estrutura para os capítulos seguintes, mantendo os números como texto nos versículos. Os capítulos que ainda não forem adicionados continuarão indicados como indisponíveis. O texto adicionado será incluído automaticamente na leitura, partilha e pesquisa global. Confirma os capítulos, versículos e pontuação com a tua fonte.

### Cifras (acordes)
- **Dois modos**, à escolha em cada cântico e por defeito nas Definições:
  - **Simplificado** — só acordes maiores e menores (Am7 → Am, C9 → C, G/B → G).
  - **Completo** — o acorde exatamente como foi escrito.
- **Acordes sobre a letra**, que se podem mostrar ou esconder.
- **Transposição** por semitons, com escolha entre sustenidos (#) e bemóis (♭).
- **Diagramas de guitarra** e de **teclado** para os acordes do cântico, que acompanham o modo e a transposição.
- **Editor de cifras integrado:** escreve o acorde entre colchetes antes da sílaba, por exemplo `[G]Ha [D]nkhensa`, ou toca nos acordes rápidos para os inserir no cursor. A letra original não pode ser alterada, e as cifras ficam guardadas no aparelho, separadas do catálogo.
- **Cópia de cifras (Android/iOS):** em Definições → Dados, exporta um ficheiro JSON e guarda-o fora da app. Ao restaurar, escolhe se manténs ou substituis cifras existentes quando houver conflitos. A cópia não inclui favoritos nem listas de culto.

### Definições
Aparência, tamanho da letra, modo de cifras, verificar atualizações OTA ou abrir a página de lançamentos, partilhar a app, Sobre nós, reportar um bug, contactos (WhatsApp, Facebook, Instagram) e repor definições/favoritos.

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
npm run lint         # análise estática
npx tsc --noEmit     # verificação de tipos
npm run validate     # valida o catálogo de cânticos
npm run import:pdf   # regera o catálogo a partir do PDF em MHALAMHALA_documentacao_v1
```

### Dependências e segurança

O `package.json` força `minimatch` 11 apenas em `@expo/fingerprint` para corrigir os avisos dessa dependência. Como é uma versão principal fora do intervalo declarado pelo Expo, testa a geração do fingerprint ao atualizar o Expo e remove a substituição quando houver uma correção compatível.

O `npm audit` ainda apresenta três entradas moderadas na cadeia `react-native-svg` → `css-select` → `css-what`. A correção disponível exige alterações incompatíveis; não uses `npm audit fix --force` sem validar uma solução compatível com o Expo e a app.

### Android (APK) e lançamentos
```bash
npx eas-cli login
npx eas-cli build -p android --profile production-apk
```
O perfil `production-apk` gera um APK para distribuição direta, com o canal e ambiente de produção; o perfil `production` continua a gerar um AAB para a Google Play. Antes da build, confirma `version` e que `android.versionCode` é superior ao da versão instalada ou publicada. Guarda sempre a *keystore* e usa a mesma chave das versões anteriores; testa a instalação sobre a versão existente e a manutenção dos dados antes de publicar.

**Publicar uma versão (ex.: 1.0.0):**
1. Descarrega o APK da página do build no EAS e renomeia-o para `MHALAMHALA-1.0.0.apk`.
2. No GitHub: *Releases → Draft a new release*, tag `v1.0.0`, anexa o APK e publica. A app abre `releases/latest` em *Definições → Atualizações*.

### Site de apresentação

O site independente está em `docs/`. Para o pré-visualizar, serve essa pasta por HTTP, por exemplo com `python -m http.server 5056 --directory docs`. Para o publicar no GitHub Pages, envia as alterações para o GitHub e, em **Settings → Pages**, escolhe *Deploy from a branch*, a branch desejada e a pasta `/docs`; guardar os ficheiros localmente não publica o site.

O site consulta a API do GitHub ao abrir para mostrar a versão, data e tamanho do APK e volta a consultá-la em cada clique, iniciando diretamente o download do único APK anexado ao release público estável mais recente. Publica exatamente um APK em cada release; se faltar, houver vários, ou a API estiver indisponível ou limitada, a página informa o utilizador e oferece o link para o release. Sem JavaScript, os botões levam à secção de download, onde há um link para o release. Atualizações OTA não criam um novo APK nem um release. O botão Windows permanece desativado enquanto essa versão não estiver disponível.

O mockup usa uma captura real em `docs/app-preview.jpg`. A imagem Open Graph aponta para o ícone público no GitHub; atualiza esse endereço se o repositório ou a branch mudar.

O favicon e o ícone para o ecrã inicial em `docs/` são versões enquadradas do ícone da aplicação; atualiza-os também se a identidade visual mudar.

O site carrega as fontes Playfair Display e Poppins do Google Fonts; sem ligação a esse serviço, usa as fontes alternativas do sistema.

A secção de contribuições encaminha sugestões públicas para as issues do GitHub e assuntos privados para o WhatsApp. Se o contacto mudar em `src/config.ts`, atualiza também a ligação em `docs/index.html`.

**Atualizações da app já instalada:**
- Alterações compatíveis de código, texto e recursos: `npm run publish:update` publica uma atualização OTA no canal **preview**, usando o ambiente EAS **preview**. Para produção, depois de testar, usa `npx eas-cli update --channel production --environment production --message "Descrição da atualização"`. Publicar é uma ação separada: guardar alterações no projeto não as envia aos utilizadores.
- Nas builds Android/iOS de lançamento com OTA configurada, a app verifica e descarrega automaticamente atualizações compatíveis ao arrancar e, no máximo uma vez por hora, quando volta ao primeiro plano. Ao concluir o download, pergunta se deve reiniciar agora ou mais tarde. Se escolheres mais tarde, a atualização é aplicada na próxima abertura completa. O uso offline continua disponível; em *Definições → Verificar atualizações* podes também verificar manualmente. Sem internet, tenta novamente mais tarde.
- A política `fingerprint` calcula a versão de execução a partir do projeto nativo. Alterações nativas exigem um novo build; confirma a compatibilidade num APK de teste antes de publicar uma atualização. APKs antigos com a política `appVersion` precisam de instalar o novo APK para receber atualizações da nova versão de execução.
- Para distribuir um novo APK, aumenta `version` quando apropriado e instala-o por cima do anterior usando a mesma keystore; confirma que os dados foram mantidos.
- Testa o fluxo OTA numa build de lançamento real: cria e instala uma build de teste com o canal e runtime pretendidos, publica nesse canal uma alteração compatível e verifica o download, o aviso, **Mais tarde**, o reinício e os dados guardados. Expo Go e a versão web não validam o comportamento nativo de OTA. O código do aviso só estará presente depois de instalar uma build que o inclua ou de receber uma atualização OTA compatível que o inclua.

> A versão para Windows (PWA) ainda está em desenvolvimento e **não está disponível para distribuição**.

### Windows (PWA instalável, sem .exe), em desenvolvimento
O Windows (Smart App Control) bloqueia `.exe` não assinados, por isso a versão para computador é uma **PWA**: abre no Edge/Chrome e instala-se como aplicação, com ícone próprio, janela própria e **funcionamento offline**.
```bash
npm run win:serve    # gera a build web + PWA e serve em http://localhost:5055
```
Abre `http://localhost:5055` no Edge ou Chrome e clica em **Instalar** (ícone na barra de endereço, ou ⋯ → Aplicações → Instalar este site como aplicação). Para distribuir a outros, publica a pasta `dist-web` (gerada por `npm run win:export`) num alojamento HTTPS na raiz do domínio, por exemplo Netlify, Vercel ou Cloudflare Pages.

## Configuração

Contactos e link de atualizações editam-se só em [`src/config.ts`](src/config.ts): `WHATSAPP_NUMBER`, `FACEBOOK_USER`, `INSTAGRAM_USER` e `REPO` (o link de atualizações é `REPO/releases/latest`).

## Estrutura

```
app/          ecrãs (expo-router): início, pesquisa, favoritos, definições, cântico, cifras, projetor, leitor
src/lib/      cifras, transposição, catálogo, store
src/data/     catalogue.json (gerado do PDF)
public/       manifesto e service worker da PWA (Windows)
scripts/      importação do catálogo, validação e build da PWA
```

## Conteúdo e contribuições

O catálogo foi copiado fielmente do hinário «Tinsimu ta Mhalamhala ya Evangeli» (IEADM, Assembleia de Deus em Moçambique), a partir de um PDF, e **ainda será revisto**: alguns títulos são provisórios e pode haver pequenos erros de importação. Os direitos das letras pertencem aos seus autores e à igreja; a app é gratuita e sem fins lucrativos. O texto de Genesa foi extraído do PDF fornecido com autorização pelo criador da app; fonte: Mhalamhala. O aviso do PDF é «Todos os direitos reservados a Mhalamhala ni Bibele Ya Xilande»; a licença do código não se aplica automaticamente a esse texto. Encontrou um erro? Abra uma [issue](https://github.com/Einsamerwolf2/Mhalamhala-nova-versao/issues) ou use *Reportar um bug* na app. Os acordes não são inventados: só existem os que forem escritos no editor. O ecrã nunca bloqueia enquanto a app está aberta.

## Licença

Código: [MIT](LICENSE) © Edilson Enoque. O conteúdo bíblico e as letras têm direitos próprios, conforme indicado acima.
