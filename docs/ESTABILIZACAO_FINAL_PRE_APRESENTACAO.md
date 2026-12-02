# EduDownloader Mobile — Estabilização final pré-apresentação

1º de dezembro de 2026.

## 1. Versão utilizada

A estabilização partiu da branch `main` no commit `c1193fa9d470450783943e0f8518337407970134`, em `C:\Users\Pessoal\Documents\GitHub\EduDownloader_DesenvolvimentoMobile`. A árvore inicial continha apenas o relatório de auditoria como arquivo novo. Foram reaproveitados `node_modules`, Python 3.14.8 e o ambiente virtual, yt-dlp 2026.10.26, Deno 2.9.8 e FFmpeg/FFprobe 9.0.2. O relatório anterior foi preservado. [Auditoria](AUDITORIA_FINAL_PRE_APRESENTACAO.md)

## 2. Problemas confirmados

- A conversão da galeria chegava a uma tela de sucesso por temporizador. O caminho integrado com `navigation` ultrapassava o aviso de recurso pendente e oferecia abrir ou baixar um MP3 inexistente.
- No Windows, um arquivo temporário ocupado no instante da limpeza podia trocar um cancelamento confirmado pelo motor por `CLEANUP_FAILED`.
- O teste do PDF recebia um `Buffer` que podia começar em posição diferente de zero. O leitor JPEG de `pdf-lib` 1.17.1 consultava a alocação subjacente a partir da posição zero.
- O prazo de 24 s da fixture DASH foi atingido uma vez na auditoria. O cenário isolado voltou a passar com esse prazo nesta rodada.

## 3. Reprodução e causa

**Galeria.** O teste agora começa na Home, seleciona o vídeo com o dublê nativo e tenta converter com um objeto de navegação. Ele cobre também o retorno. Outro teste abre as duas rotas antigas, injeta progresso, metadados e callbacks fictícios e confirma que só o aviso e o retorno permanecem acessíveis. [Regressões](../tests/format-choice.test.cjs)

**Limpeza.** Um teste abriu um arquivo real dentro do espaço de trabalho da tarefa sem compartilhamento para exclusão. O Windows retornou `PermissionError` com `winerror=32`. Antes da correção, o caso que liberava o arquivo logo após a primeira tentativa terminou como `failed`. A origem exata do handle observado na auditoria anterior continua desconhecida. Mantivemos a execução com FFmpeg real como verificação separada. [Teste](../backend/tests/test_jobs.py)

**DASH.** A repetição do teste de integração registrou, no cenário `mp4-360p`, 6,03 s e 2,99 s para as duas transferências de origem, 0,56 s para o FFmpeg e 2,04 s para a verificação. São aproximadamente 11,62 s nessas fases, além da fila e demais etapas. Os cinco casos de mídia do cliente completaram, inclusive MP3 de 192 kbps e transferência em intervalos HTTP. O orçamento de teste continua em 24 s e o padrão operacional em 600 s. [Teste de integração](../backend/tests/test_mobile_roundtrip.py) · [Medições do motor](../backend/app/engine.py)

**PDF.** O JPEG tem SHA-256 `bc4bd733d7c6fc317ee06125e5c3af3d62815a8ddc250588bcf3719012e083c3`. A visão de teste agora tem um byte de prefixo intencional. O dublê entrega uma `Uint8Array` com alocação própria, preservando o conteúdo da imagem. O gerador de produção continua a usar a API nativa. [Teste do PDF](../tests/pdf-integration.test.cjs)

## 4. Correções realizadas

- A Home identifica a prévia. A galeria mantém o seletor e os metadados do vídeo. A escolha mantém as opções de 128, 192 e 320 kbps e informa que a extração está indisponível. As duas rotas antigas mostram o aviso sem progresso, resultado ou ações de arquivo. O teste cobre a permanência na escolha e o retorno.
- Depois de o motor confirmar o cancelamento, a limpeza pode tentar novamente após 50, 100 e 200 ms, exclusivamente para códigos Windows de compartilhamento ou bloqueio (`32` e `33`). Enquanto aguarda, a tarefa permanece sem arquivo disponível. Uma falha persistente ainda retorna `CLEANUP_FAILED` e entra na limpeza adiada. O teste confirma o limite das tentativas e que o worker processa o job seguinte. A validação do caminho continua em `Storage`. [Gerenciador](../backend/app/jobs.py) · [Armazenamento](../backend/app/storage.py)
- O retorno do dublê do PDF passa a fornecer corretamente os bytes da imagem. Os testes continuam cobrindo escrita truncada, leitura, contagem de páginas e registro na biblioteca.

## 5. Arquivos modificados

| Arquivos | Motivo |
| --- | --- |
| `HomeScreen.js`, `ConvertGalleryVideoScreen.js`, `FormatChoiceScreen.js` | Identificar a prévia e aplicar o aviso no ponto de entrada real. |
| `ConversionProgressScreen.js`, `ConversionCompleteScreen.js` | Proteger os dois pontos de entrada registrados com uma tela que reaproveita a identidade visual do módulo. |
| `ProfileScreen.js` | Explicar o acesso à prévia na Ajuda e manter explícitas as opções parciais já existentes. |
| `tests/format-choice.test.cjs`, `tests/navigation.test.cjs`, `tests/pdf-integration.test.cjs` | Cobrir navegação real, rotas antigas e bytes do JPEG com deslocamento no dublê. |
| `backend/app/jobs.py`, `backend/tests/test_jobs.py` | Tratamento localizado de bloqueio transitório e testes com bloqueio real no Windows. |
| `package.json`, `package-lock.json` | Script `npm test` e atualização da entrada transitiva de `cross-spawn`. |
| `README.md`, este relatório | Descrever a versão, a arquitetura híbrida e o roteiro Android. |

## 6. Validação automatizada

| Verificação | Resultado |
| --- | --- |
| JavaScript | `npm test` passou **161/161**, com comunicação em loopback. O teste de navegação percorreu os imports e assets estáticos. A rodada focada de galeria, navegação e PDF passou **25/25**, incluindo **7/7** testes de integração do PDF. |
| Lint | **57 arquivos, 0 erros e 0 avisos**, usando o preset Expo efêmero da auditoria. As cinco ocorrências de `react-hooks/refs` desapareceram com a remoção da animação simulada. |
| Typecheck | A tentativa de `tsc --noEmit` com TypeScript 7.0.2 exibiu a ajuda e saiu com código 1. O projeto JavaScript continua sem `tsconfig.json`. |
| Integridade de dependências | `npm ls` confirmou o manifesto e as versões instaladas. `pip check` não encontrou dependências quebradas. `npm audit --omit=dev` manteve as três entradas moderadas da cadeia `minimatch`, com zero alertas críticos. |
| Expo Doctor | **18/20** nas duas tentativas. As três divergências de versão contam como uma verificação. A segunda verificação pendente é a do esquema, que falhou por desconexão TLS com a API do Expo. Na auditoria anterior, a mesma verificação havia passado e o resultado fora 19/20. `expo config --type public --json` leu a configuração local e confirmou o SDK 58.0.0. |
| Exportação Android | Aprovada. Metro empacotou 1.208 módulos e o manifesto referencia 163 assets, todos conferidos. O bundle Hermes tem 3.200.675 bytes e SHA-256 `268f0f2bb75363c367c8ba55401e4749560d0448f0a4ed7dbb9018ddb3cabf0e`. Saída em `.cache/estabilizacao-bundle-android-final`. |
| Backend Python | Primeira suíte completa **48/60**, com 12 falhas e um aviso de depreciação do TestClient. A segunda, executada após a exportação Android, passou **57/60**, com três falhas de prazo e o mesmo aviso. Nessa rodada passaram o cancelamento no FFmpeg real, os dois casos de bloqueio no Windows e a integração Uvicorn–cliente com todas as mídias sintéticas. |
| Git | `git diff --check` passou. Ferramentas, logs, credencial e exportação ficam em diretórios ignorados. |

A inspeção do diff confirma que a autenticação, a política de origens, os limites operacionais, o processamento de mídia, o uso de HTTP Range e SHA-256 continuam no núcleo original. Não há mudança no seletor nativo de imagens, no gerador do PDF, em Downloads, Histórico ou nos serviços do app. A auditoria anterior e a fixture JPEG conservaram seus hashes. A verificação do dispositivo é registrada separadamente no checklist.

Na primeira rodada do backend, nove falhas retornaram `ENGINE_UNAVAILABLE` na análise. As outras três foram esperas em verificação, no job seguinte ao cancelamento, ou no começo de uma transferência. Observou-se carga de CPU a 100% e `TASK_TIMEOUT` na sondagem dos quatro motores. A inicialização em loopback voltou a indicar `ready=true` numa repetição e a segunda suíte superou a fase de detecção. Essa evidência aponta sensibilidade ao ambiente, com resultados completos registrados acima.

Na segunda rodada, os testes remanescentes falharam nos prazos exercidos pelas próprias verificações:

- `test_two_resolutions_mux_and_real_mp3_encoding` ainda viu `verifying` ao fim da espera de 22 s. O caso `mp4-360p` registrou 6,41 s e 10,55 s nas transferências, 1,39 s no FFmpeg e 1,18 s na verificação, aproximadamente 19,53 s nessas fases. A integração Uvicorn–cliente separada passou com o mesmo arquivo e orçamento de 24 s. [Teste de resoluções](../backend/tests/test_engine.py)
- `test_workspace_cleanup_error_does_not_stop_worker` esgotou a espera de 4 s ainda em `downloading`, antes de atingir a limpeza injetada. A limpeza adiou o erro quando o encerramento cancelou a tarefa. Os dois novos testes confirmaram a continuidade do worker após os bloqueios controlados. [Testes de limpeza](../backend/tests/test_jobs.py)
- `test_supervisor_enforces_native_memory_and_cpu_limits` atingiu os 8 s de tempo de parede no caso de CPU. O teste terminou com `TASK_TIMEOUT`. O caso de limite nativo precisa ser interpretado junto ao resultado da repetição focada. [Teste do supervisor](../backend/tests/test_jobs.py) · [Supervisor](../backend/app/processes.py)

A repetição focada passou **3/3** sem mudanças. Os tempos por caso foram 16,59 s para as duas resoluções e MP3, 11,38 s para o teste completo de limpeza e continuidade do worker e 5,90 s para os dois limites nativos testados em conjunto.

Os prazos e as asserções dos testes existentes foram preservados. A diferença de tempo variou entre as execuções e um resultado isolado positivo não equivale a uma suíte completa aprovada.

## 7. Comparação com a auditoria

Na auditoria, o risco principal era apresentar um MP3 fictício. O teste novo cobre o caminho em que a regressão ocorria e os acessos diretos às rotas antigas. O aviso do Perfil sobre armazenamento e qualidade permanece explícito. O JPEG válido foi preservado e a instabilidade do dublê foi corrigida. O caso Windows com bloqueio transitório passa pelo caminho de espera limitada, enquanto um bloqueio persistente continua observável. A comparação dos números completos está na seção de validação. [Auditoria anterior](AUDITORIA_FINAL_PRE_APRESENTACAO.md#6-resultados-dos-testes)

## 8. Limitações e etapas pendentes

- A conversão real da galeria e a exportação de áudio extraído ficam para evolução futura. O PDF usa a geração existente, com retorno disponível após erro e sem cancelamento durante o trabalho.
- A verificação SHA-256 abrange a transferência remota normal. Downloads diretos e recuperações específicas após reinício usam as verificações disponíveis de formato e tamanho. Ao retomar um job remoto válido, o temporário incompleto pode exigir nova transferência desde o início.
- O diário pode guardar a URL de origem direta para nova tentativa. Use amostras autorizadas e sem URLs assinadas. Os jobs da API têm retenção limitada e são voláteis após reinício do servidor.
- Armazenamento detalhado e qualidade padrão no Perfil seguem como opções em integração. As cinco abas usam React Navigation e os fluxos existentes de mídia e PDF foram mantidos.
- A confirmação anterior do usuário para o MP3 de 192 kbps cobriu identificação, conclusão, reprodução, registro único e persistência. A homologação desta revisão aguarda execução e confirmação no Android real.

## 9. Dependências e segurança

O `npm update cross-spawn` mudou somente a entrada transitiva `7.0.6` para `7.1.2` no lockfile. O CLI Expo e o depurador React Native aceitam a versão pela faixa `^7.0.6`. A versão corrigida protege a cadeia de ferramentas no Windows. O aviso moderado de `minimatch` 10.2.6 permanece via `@expo/fingerprint`, cuja faixa `^10.2.6` não inclui a correção na série 11. A atualização dessa cadeia deve ser avaliada separadamente. [Aviso cross-spawn](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) · [Aviso minimatch](https://github.com/advisories/GHSA-g3hv-75wg-m249)

As versões `expo 58.0.26`, `expo-file-system 58.0.14` e `expo-sharing 58.0.23` permanecem fixadas. Uma mudança nessas dependências fica condicionada a evidência no aparelho ou a uma correção pontual validada. [Referência do SDK 58](https://docs.expo.dev/versions/v58.0.0/)

## 10. Ambiente de homologação Android

Nesta sessão ficaram em execução o Metro em `127.0.0.1:8081`, o FastAPI em `127.0.0.1:8765` e o servidor de amostras em `127.0.0.1:8096`. O Metro entregou o manifesto Android. A consulta autenticada à API retornou `ready=true` com os quatro motores detectados. A consulta sem credencial retornou HTTP 401. As duas amostras responderam HTTP 200 com seus MIME corretos. A primeira inicialização do backend excedeu o prazo de detecção em um período de carga alta. A repetição recuperou a disponibilidade com a configuração original. O ADB foi preparado localmente, e a listagem ainda não tinha aparelho conectado.

A credencial fica em `.cache/estabilizacao-android/demo.token`, arquivo local ignorado pelo Git. Abra o arquivo na sua sessão de Windows ou leia-o em um terminal privado para preencher o campo no aparelho.

Com a depuração USB ativa no aparelho e o computador autorizado, execute na raiz do projeto:

```powershell
$adb = '.\.tools\android-homologacao\platform-tools\adb.exe'
& $adb devices
& $adb reverse tcp:8081 tcp:8081
& $adb reverse tcp:8765 tcp:8765
& $adb reverse tcp:8096 tcp:8096
& $adb shell am start -a android.intent.action.VIEW -d 'exp://127.0.0.1:8081' -p host.exp.exponent
```

Se houver mais de um aparelho, selecione o alvo com `adb -s <serial>`. Abra `exp://127.0.0.1:8081` no Expo Go compatível com o SDK 58. Em **Baixar mídia por link**, informe a credencial temporária pelo campo de sessão. A origem da API é `http://127.0.0.1:8765` no modo de desenvolvimento. As portas da API, do Metro e das amostras ficam em loopback e atravessam o cabo USB. Para uso via rede, a API precisa de origem HTTPS confiável. [ADB oficial](https://developer.android.com/tools/adb) · [Backend](../backend/README.md)

O servidor das amostras disponibiliza `http://127.0.0.1:8096/authorized.mp4`, `http://127.0.0.1:8096/authorized.mp3` e `http://127.0.0.1:8096/slow.mp4`. As duas primeiras mídias são sintéticas. O MP3 de 192 kbps deve ser ensaiado com uma origem autorizada que ofereça essa opção pelo backend. As URLs de amostra em loopback atendem ao caminho direto do app. [Amostras](../tests/fixtures/README.md)

Para refazer a sessão em outro momento, inicie o backend conforme o README, com token temporário privado e os quatro motores disponíveis. Na raiz, defina `EXPO_PUBLIC_EDU_API_BASE_URL=http://127.0.0.1:8765` no ambiente do Metro e execute `npx expo start --go --localhost --port 8081`. Em outro terminal, execute `node scripts/serve-authorized-fixtures.cjs --host 127.0.0.1 --port 8096`. [Configuração do backend](../backend/README.md) · [Expo CLI](https://docs.expo.dev/more/expo-cli/)

## 11. Checklist de homologação Android

- [ ] **Navegação.** Abrir o app, alternar pelas cinco abas, acessar os módulos pela Home e usar o Voltar físico. Abrir um arquivo e voltar do visualizador externo.
- [ ] **Downloads.** Baixar um MP4 direto e um MP3 de 192 kbps pelo backend. Conferir progresso, reprodução, registro único em Downloads e Histórico e reabertura após relançar o app. Testar cancelamento em fila ou transferência, retomada, compartilhamento e exportação com amostras descartáveis.
- [ ] **PDF.** Selecionar duas ou três imagens próprias, testar reordenação e remoção, escolher tamanho, orientação e margens. Gerar, verificar a contagem, abrir, compartilhar e exportar. Confirmar o mesmo PDF após relançar o app.
- [ ] **Galeria.** Escolher um vídeo e uma qualidade. Tocar em Converter para áudio, conferir o aviso de indisponibilidade, voltar pelo cabeçalho e pelo Android e confirmar que a tentativa não adicionou arquivo nem registro.
- [ ] **Perfil.** Abrir Ajuda e Sobre. Conferir os avisos de integração em Armazenamento e Qualidade padrão.

## 12. Parecer de prontidão

O maior risco funcional da versão auditada foi removido. O ambiente está preparado para o ensaio USB, com a homologação manual e a estabilidade da suíte completa Python ainda pendentes. A apresentação deve usar os downloads e o PDF validados no aparelho de destino e mostrar a galeria como prévia. Para cancelamento ao vivo, priorize fila ou transferência até obter evidência repetida no aparelho e no host da apresentação.
