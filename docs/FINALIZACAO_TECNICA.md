# EduDownloader Mobile — Finalização técnica

1º de dezembro de 2026. Revisão local de `main`, com base em `c1193fa9d470450783943e0f8518337407970134` e nas alterações da estabilização anterior. [Estabilização](ESTABILIZACAO_FINAL_PRE_APRESENTACAO.md) · [Auditoria](AUDITORIA_FINAL_PRE_APRESENTACAO.md)

## 1. Pendências anteriores

- A última suíte Python tinha passado em 57 de 60 casos. Três testes de processamento, limpeza e supervisão haviam falhado por prazo e passado isoladamente.
- O Expo Doctor registrava 18 de 20 verificações, com falha TLS na consulta de esquema e divergência das versões recomendadas para o SDK 58.
- O lint dependia de um preset instalado fora do projeto. Faltavam configuração permanente e comando de verificação de formatação.
- A homologação no Android foi adiada por indisponibilidade do cabo USB.

## 2. Ambiente e reprodução

Antes dos testes, as portas 8081, 8765 e 8096 já estavam sem listeners. A verificação encontrou zero conexões ativas nessas portas e zero diretórios de jobs na pasta de runtime da sessão. Os PIDs registrados na preparação anterior já não estavam ativos. Logs, credencial local, ferramentas e arquivos foram preservados. O ambiente ficou em pausa.

A primeira suíte Python completa, com os serviços de homologação parados e apenas amostras locais, passou em 60 de 60 casos em 179,62 s. Os testes de duas resoluções e MP3, limpeza com continuidade do worker e limites nativos tomaram 15,15 s, 7,94 s e 7,20 s respectivamente. Os valores são tempos totais de cada teste.

## 3. Causas e decisões

O histórico de falhas em processamento e detecção dos motores coincide com carga alta no Windows. Os três casos voltaram a passar juntos na suíte inicial desta rodada sem ajuste de prazo. A verificação não isolou um defeito nos limites, no cancelamento ou na limpeza adiada. A API do Expo retornou HTTP 200 para a consulta de esquema no `curl` e no Node, com verificação TLS ativa. A falha de conexão anterior não foi reproduzida nesses probes.

A seleção de imagens do PDF solicitava permissão da biblioteca antes de abrir o seletor do sistema. O SDK 58 oferece seleção de imagens sem esse pedido. No Android, o módulo usa `PickVisualMedia` e `PickMultipleVisualMedia` para receber apenas os itens escolhidos. [Expo ImagePicker SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/)

## 4. Correções realizadas

- O PDF abre o seletor do sistema diretamente. Os testes cobrem a ausência do pedido amplo, seleção em lotes, limite de 20 imagens, cancelamento, falha nativa e preservação da seleção anterior.
- O plugin do seletor desabilita câmera e microfone. A configuração Android bloqueia `READ_EXTERNAL_STORAGE` e `WRITE_EXTERNAL_STORAGE` no manifesto da build própria. [Configuração Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/config/app/#blockedpermissions)
- ESLint com o preset do Expo e Prettier passaram a ser ferramentas de desenvolvimento fixadas no lockfile. Os comandos são `npm test`, `npm run lint` e `npm run format:check`. [Guia de lint do Expo](https://docs.expo.dev/guides/using-eslint/)

## 5. Componentes e ações compartilhadas

`useAsyncLock` protege as aberturas e confirmações em Downloads e Histórico. Cada tipo de ação mantém sua própria trava, adquirida no toque e liberada depois da conclusão ou do erro. As telas conservam seus callbacks e mensagens. Em Downloads, remover um registro difere de apagar um arquivo físico. No Histórico, excluir remove apenas o registro. [Hook](../src/hooks/useAsyncLock.js) · [Downloads](../src/screens/DownloadsScreen.js) · [Histórico](../src/screens/HistoryScreen.js)

As telas já reutilizam filtros, ícones, estado de disponibilidade e o diálogo de confirmação. Os cartões e menus têm ações, estados e estruturas diferentes. A extração ficou restrita à trava compartilhada. Um teste novo verifica que toques repetidos não abrem duas vezes o mesmo arquivo e que uma falha permite nova tentativa. [Regressão](../tests/media-ui.test.cjs)

## 6. Arquivos desta rodada

| Arquivos | Alteração |
| --- | --- |
| `app.json`, `src/screens/SelectImagesScreen.js`, `tests/pdf-interface.test.cjs` | Permissões da build e fluxo de seleção por item, com cobertura de falhas e cancelamento. |
| `src/hooks/useAsyncLock.js`, `src/screens/DownloadsScreen.js`, `src/screens/HistoryScreen.js`, `tests/media-ui.test.cjs` | Reaproveitamento da trava de ações repetidas e cobertura de reabertura após erro. |
| `eslint.config.js`, `.prettierrc.json`, `package.json`, `package-lock.json` | Configurações e dependências de desenvolvimento. |
| `README.md`, `docs/FINALIZACAO_TECNICA.md` | Comandos de qualidade, evidências e roteiro de retomada. |

## 7. Validação automatizada

| Verificação | Resultado |
| --- | --- |
| JavaScript | `npm test` passou **162/162**. A repetição focada passou **41/41** em Downloads, Histórico, PDF e navegação. A primeira rodada focada identificou uma referência antiga no cancelamento do diálogo do Histórico. O handler foi atualizado para a trava compartilhada. |
| ESLint | `npm run lint` passou sem avisos ou erros em `App.js`, `index.js` e `src/`. |
| Prettier | `npm run format:check` apontou **61 arquivos** com diferenças. As telas e testes editados já divergiam da configuração na base Git. A verificação focada das quatro configurações e do hook novo passou. |
| Typecheck | `tsc --noEmit`, disponível pela cadeia de ferramentas, exibiu a ajuda e saiu com código 1. O aplicativo é JavaScript e não tem `tsconfig.json`. |
| Expo Doctor | **19/20**. O esquema passou. A verificação restante abrange três versões de execução abaixo da recomendação. |
| Permissões | `expo config --type introspect --json` confirmou `tools:node=remove` para `CAMERA`, `RECORD_AUDIO`, `READ_EXTERNAL_STORAGE` e `WRITE_EXTERNAL_STORAGE`. |
| Dependências | `npm ls --depth=0` passou e o manifesto corresponde à raiz do lockfile. `pip check` não encontrou dependências quebradas. |
| Android | Exportação Hermes aprovada em `.cache/finalizacao-bundle-android`, com 1.209 módulos e 163 assets verificados. O bundle tem 3.200.749 bytes e SHA-256 `9176ad5efad82ac23f8c8338acb39151e50ee005a4b8aec930038ffb143df87a`. |
| Python | **60/60 em duas suítes completas consecutivas**, em 179,62 s e 181,64 s. As duas execuções receberam um aviso de depreciação do TestClient. Na segunda, os três testes antes intermitentes levaram 19,81 s, 7,73 s e 8,55 s respectivamente, considerando o tempo total de cada teste. Os prazos, asserções e limites operacionais foram preservados. |
| Git | `git diff --check` concluiu com código 0. A credencial, as ferramentas, as saídas e os logs continuam em caminhos ignorados. |

Os testes Python usaram o ambiente virtual da pasta `backend`, os motores locais e `EDU_TEST_EXTERNAL_MOBILE=0`. As verificações com rede passaram por loopback. As portas da sessão de homologação permaneceram fechadas durante as duas suítes. Na inspeção final, nenhuma dessas portas estava em escuta e nenhum processo dos motores de teste permanecia ativo.

## 8. Dependências, permissões e segurança

| Pacote | Instalado | Recomendado pelo Expo Doctor |
| --- | --- | --- |
| `expo` | `58.0.26` | `~58.1.0` |
| `expo-file-system` | `58.0.14` | `~58.0.15` |
| `expo-sharing` | `58.0.23` | `~58.0.24` |

As versões de execução foram preservadas. Os três pacotes fazem parte da build e a troca depende do teste de arquivos, PDF e compartilhamento no Android. O diff do lockfile em relação à base mostra a atualização anterior de `cross-spawn` e as novas ferramentas de desenvolvimento. Os pacotes de execução do manifesto mantêm as mesmas faixas. [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) · [Expo FileSystem](https://github.com/expo/expo/blob/sdk-58/packages/expo-file-system/CHANGELOG.md) · [Expo Sharing](https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/CHANGELOG.md)

`npm audit` e `npm audit --omit=dev` reportaram as mesmas três entradas moderadas e zero altas ou críticas. `expo`, `@expo/fingerprint` e `minimatch` contabilizam um único aviso subjacente. O registro retornou `10.2.6` como última versão da série 10. O fingerprint `0.21.10` instalado e o `0.22.0` usado pelo Expo `58.1.0` ainda declaram `^10.2.6`. A correção começa em `11.0.1`, fora dessa faixa. O downgrade para SDK 52 sugerido pelo npm tem impacto amplo. [Aviso minimatch](https://github.com/advisories/GHSA-g3hv-75wg-m249)

As três ferramentas diretas são `eslint 9.39.5`, `eslint-config-expo 58.0.4` e `prettier 3.8.1`. O preset é o recomendado pelo Expo instalado. O registro indica fim de suporte para ESLint 9.39.5 e a versão foi escolhida pela compatibilidade já exercitada nesta revisão. A atualização do linter deve ser avaliada junto com o preset.

O app armazena downloads, PDFs e registros no diretório privado de documentos. A exportação usa a pasta escolhida pelo usuário e o compartilhamento usa a integração nativa. A configuração do manifesto afeta builds próprias. O Expo Go tem seu próprio manifesto, e nele o controle local é a ausência de pedidos amplos no código JavaScript do aplicativo. A seleção de vídeo no iOS pode depender da decisão do sistema ao entregar o arquivo original. [Expo FileSystem SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/) · [Expo ImagePicker SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/)

As regras Git cobrem a credencial temporária, `.env`, `.tools`, `.venv`, `.expo`, caches e logs. A checagem usou os caminhos e metadados do Git.

## 9. Comparação com a auditoria e com a integração da Emilly

- A seleção, a organização, o limite de imagens e os callbacks do PDF da Emilly continuam no fluxo atual. O passo final das interfaces históricas evoluiu para a geração real de PDF em etapas anteriores. Nesta rodada mudou apenas a forma de abrir o seletor. [Integração da Emilly](INTEGRACAO_EMILLY_PDF.md)
- O lint ausente na integração anterior ganhou configuração permanente. A verificação de formatação fica em comando separado, preservando a revisão de código sem reformatar o legado.
- A duplicação concreta de travas identificada na auditoria virou um hook compartilhado. As diferenças entre os cartões e as ações ficaram nas respectivas telas. A galeria continua a apresentar a conversão como prévia indisponível. [Auditoria](AUDITORIA_FINAL_PRE_APRESENTACAO.md)

## 10. Pendências restantes

- Fazer a homologação física do seletor, da exportação, do compartilhamento, do retorno de outros apps e da reprodução após reiniciar.
- Validar no aparelho qualquer atualização do Expo e dos módulos nativos, inclusive o comportamento do manifesto em uma build própria se ela entrar na apresentação.
- Tratar a cadeia transitiva de `minimatch` quando houver uma versão corrigida suportada pelos pais ou uma mudança de SDK que possa ser homologada.

## 11. Reiniciar o ambiente de homologação

Quando o cabo estiver disponível, abra três terminais PowerShell na raiz do repositório. Use o primeiro para executar o backend com os motores, o ambiente virtual e a credencial da sessão anterior.

```powershell
$repoRoot = (Get-Location).Path
$demoDir = Join-Path $repoRoot '.cache/estabilizacao-android'
$sessionToken = [IO.File]::ReadAllText((Join-Path $demoDir 'demo.token')).Trim()
$env:EDU_CLIENT_TOKENS = @{ demo = $sessionToken } | ConvertTo-Json -Compress
$env:EDU_PORT = '8765'
$env:EDU_DATA_DIR = Join-Path $demoDir 'backend-runtime'
$env:EDU_DIRECT_HOSTS = ''
$env:EDU_DENO = (Resolve-Path 'backend/.tools/auditoria/deno/deno.exe').Path
$env:EDU_FFMPEG = (Get-ChildItem 'backend/.tools/auditoria-ffmpeg' -Recurse -Filter ffmpeg.exe | Select-Object -First 1).FullName
$env:EDU_FFPROBE = (Get-ChildItem 'backend/.tools/auditoria-ffmpeg' -Recurse -Filter ffprobe.exe | Select-Object -First 1).FullName
Set-Location (Join-Path $repoRoot 'backend')
& '.venv/Scripts/python.exe' -m app.main
```

Use o segundo terminal para iniciar o Expo Go em loopback com a origem da API local.

```powershell
$env:EXPO_PUBLIC_EDU_API_BASE_URL = 'http://127.0.0.1:8765'
$env:EXPO_NO_DOTENV = '1'
npx expo start --go --localhost --port 8081
```

As amostras locais podem rodar no terceiro terminal.

```powershell
node scripts/serve-authorized-fixtures.cjs --host 127.0.0.1 --port 8096
```

Conecte o aparelho com a depuração USB autorizada. Use um terminal adicional na raiz para confirmar `ready` com autenticação e encaminhar as três portas.

```powershell
$sessionToken = [IO.File]::ReadAllText((Resolve-Path '.cache/estabilizacao-android/demo.token').Path).Trim()
(Invoke-RestMethod -Uri 'http://127.0.0.1:8765/api/v1/health' -Headers @{ Authorization = "Bearer $sessionToken" }).ready
$adb = '.\.tools\android-homologacao\platform-tools\adb.exe'
& $adb devices
& $adb reverse tcp:8081 tcp:8081
& $adb reverse tcp:8765 tcp:8765
& $adb reverse tcp:8096 tcp:8096
& $adb shell am start -a android.intent.action.VIEW -d 'exp://127.0.0.1:8081' -p host.exp.exponent
```

Use o Expo Go compatível com o SDK 58. Insira a credencial do arquivo privado no formulário de sessão em **Baixar mídia por link**. O MP4 e o MP3 diretos estão em `http://127.0.0.1:8096/authorized.mp4` e `http://127.0.0.1:8096/authorized.mp3`. Use uma origem autorizada que ofereça o formato para provar MP3 de 192 kbps pelo FastAPI. Para pausar a sessão novamente, aguarde os jobs em andamento e encerre cada processo em seu terminal com `Ctrl+C`. [ADB oficial](https://developer.android.com/tools/adb) · [Backend](../backend/README.md)

## 12. Checklist final para Android

- [ ] Confirmar USB autorizado, Expo Go compatível, manifesto carregado pelo Metro e saúde autenticada do backend.
- [ ] Alternar entre as cinco abas, entrar nos módulos pela Home, usar Voltar físico e retornar de um visualizador externo.
- [ ] Baixar MP4 e MP3, incluindo uma operação autenticada pelo FastAPI. Confirmar reprodução, registro único, reabertura após reiniciar e progresso. Ensaiar cancelamento em fila ou transferência, retomada, compartilhamento e exportação.
- [ ] Selecionar duas ou três imagens no PDF com o acesso amplo da galeria desativado. Conferir cancelamento do seletor, reordenar e remover, gerar o PDF, abrir, exportar e compartilhar. Verificar o mesmo arquivo após relançar o app.
- [ ] Selecionar um vídeo na prévia, escolher qualidade, verificar o aviso, voltar e conferir que a tentativa não criou arquivo ou registro.
- [ ] Se usar uma build própria, confirmar que câmera, microfone e armazenamento amplo ficam ausentes das permissões do app.
