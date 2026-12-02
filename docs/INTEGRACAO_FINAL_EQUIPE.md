# EduDownloader Mobile — Integração final da equipe

2 de dezembro de 2026.

## Versões e recuperação

- **Principal.** `EduDownloader_DesenvolvimentoMobile`, branch `main`, com `HEAD` e `origin/main` em `c1193fa9d470450783943e0f8518337407970134`. No início, o Git listava 20 arquivos rastreados modificados, seis novos, zero remoções e zero alterações no índice.
- **Cópia recebida.** `EduDownloader-Emilly` é a raiz efetiva, com `package.json`, `src/` e `backend/`. A cópia chegou sem metadados Git. O commit de referência foi usado como terceiro estado da comparação. Os hashes dos 196 arquivos comparáveis foram conferidos antes e após a integração.
- **Backup local.** `.cache/integracao-equipe-20261202-070438/backup-alteracoes-locais.zip` contém o status original, o HEAD, o diff binário e a cópia dos arquivos. Os 27 caminhos copiados incluem `backend/pytest.ini`, que diferia do blob somente nas quebras de linha. O CRC e os bytes copiados foram conferidos. O inventário e os logs ficam no mesmo diretório ignorado. Ambientes, caches e credenciais preexistentes ficaram em seus locais originais.

Os relatórios técnicos preservados nesta versão são a [auditoria do backend mobile](auditoria-backend-mobile.md) e a [finalização técnica](FINALIZACAO_TECNICA.md). Outros relatórios intermediários da integração foram removidos durante a organização da documentação.

## Comparação e inventário

A comparação recursiva leu o commit, a árvore principal inicial com suas alterações locais e a cópia recebida. Dependências, dados de execução, metadados privados e credenciais foram excluídos da comparação de código. A comparação normalizou CRLF para textos de código e documentação. Diferenças de código foram verificadas por diff e comparação de sintaxe JavaScript e Python para distinguir comentários e formatação de mudanças executáveis.

| Diferença em relação à árvore principal inicial | Arquivos |
| --- | ---: |
| Mudou somente na cópia recebida em relação ao commit | 29 |
| Mudou nas duas cópias em relação ao commit | 11 |
| Novo exclusivamente na cópia recebida | 1 |
| Cópia recebida igual ao commit, com mudança somente na principal | 3 |
| Ausente da cópia recebida | 127 |
| Total de caminhos diferentes | 171 |

Foram avaliados **41 caminhos com mudanças vindas da cópia recebida**. Os 127 ausentes incluíam 88 documentos ou evidências, 21 arquivos de testes JavaScript e fixtures, seis arquivos de testes Python e seu `pytest.ini`, scripts de amostras e prévia, módulos de prévia, o `useAsyncLock`, configurações de qualidade e dois arquivos descritivos de assets. Nenhum desses itens foi removido da principal. As três mudanças presentes só na principal em arquivos que existiam na cópia são `app.json`, `package.json` e `package-lock.json`.

## Decisões sobre as contribuições

| Arquivo ou alteração | Benefício identificado | Decisão | Evidência de validação |
| --- | --- | --- | --- |
| `backend/app/storage.py` e `backend/app/jobs.py`, contenção e verificação do resultado | **Segurança.** Vincular o resultado ao diretório do próprio job na publicação e na entrega HTTP | **Incorporada com adaptações.** Usa o nome interno fixo, compara o diretório direto, inspeciona o arquivo sem seguir link e recusa arquivo com vínculo adicional. Um candidato inválido é rejeitado antes de podar o workspace. | Casos com caminho de outro job, caminho com `..`, arquivo ausente, truncado, hard link e publicação válida. A suíte mantém cobertura Range, integridade e isolamento. |
| `backend/app/storage.py` e `backend/app/processor.py`, sanitização ASCII separada | **Segurança.** Restringir nomes reservados do Windows | **Incorporada com adaptações** em `plans.py`. Reaproveita `title` e usa a regra de caminho Windows do Python, preservando acentos e o contrato de nome da mídia. O nome informado pelo usuário continua sem participar do caminho físico do backend. | Testes com `CONIN$`, `COM¹`, `LPT²`, separadores, pontuação e título Unicode legítimo. |
| `backend/app/processor.py`, assinatura MP3 | **Segurança e validação.** Exigir início coerente na saída MP3 produzida pelo FFmpeg | **Incorporada com adaptações.** A checagem lê o cabeçalho MPEG Layer III com ou sem ID3v2, incluindo footer na versão 2.4. A exigência adicional vale para MP3 transcodificado. MP3 original continua sujeito à inspeção com FFprobe, amostras de decodificação e SHA-256. | Três versões MPEG, ID3v2.2/2.3/2.4, tag inválida ou truncada e fixture MP3 real. A integração exercita MP3 original e transcodificado. |
| `src/pdf/pdfGenerator.js`, assinatura JPEG | **Segurança e melhoria funcional.** Falhar com mensagem direta quando a conversão não entrega JPEG | **Incorporada.** O prefixo é conferido antes de `embedJpg`. O leitor continua responsável pela estrutura do JPEG. A limpeza do intermediário permanece no `finally`. | Geração positiva com a fixture JPEG existente e saída inválida sem arquivo final nem evento de conclusão. |
| `backend/app/main.py`, resposta global de exceções | **Arquitetura e segurança.** Manter o contrato JSON e reduzir a exposição de dados do erro | **Incorporada com adaptações.** O middleware trata falha HTTP inesperada antes dos cabeçalhos. Registra o modelo da rota e a classe da exceção. Preserva erros conhecidos, desconexão e falhas após iniciar um stream. | Testes de 500 sem dados da URL ou da exceção, 429 com `Retry-After`, 422 e interrupção de stream. |
| `backend/app/main.py`, cota por IP | **Segurança em avaliação.** Limitar rajadas de várias identidades autenticadas atrás de um mesmo endereço | **Adiada por risco operacional.** O contador recebido roda depois do Bearer e pode consumir quota de outros clientes do mesmo ADB, proxy ou NAT. A expiração condicional acima de 2.048 chaves não impõe teto. | O proprietário continua autenticado antes das cotas existentes. A suíte cobre clientes distintos, credenciais inválidas e as operações protegidas. |
| `backend/app/main.py`, `backend/README.md` e revisão recebida, cota específica de criação de jobs | **Documentação de um mecanismo proposto.** | **Não incorporada por ausência de implementação.** A criação usa o contador geral, a fila e os limites de concorrência. O código recebido usa a cota por IP geral e não implementa `JOB_RATE_LIMIT`. | Inspeção de `create_job`, `owner` e `RateLimit` nas duas árvores. |
| `backend/app/security.py`, `egress.py`, `engine.py`, `errors.py`, `processes.py` e notas de `plans.py` | **Documentação.** Explicar validação canônica de URL, egress, DNS, recursos, processamento e erros | **Já presente** no comportamento. A documentação de segurança foi consolidada nos READMEs. | Comparação de sintaxe sem comentários e docstrings. Testes de SSRF, redirecionamentos, prazos e supervisão preservados. |
| `src/media/*` e `src/pdf/imageSelection.js` | **Documentação.** Explicar contenção local, URI do Expo Go, SAF, diário, verificação e retomada | **Já presente** no comportamento. A cópia recebida muda comentários e formatação nessas unidades. | Comparação de sintaxe e testes de transferência, diário, arquivos e PDF. |
| `src/hooks/useMediaLibrary.js` e comentários em telas | **Documentação e componentização em avaliação.** Descrever responsabilidades e controles já existentes | **Já presente.** O hook e os componentes existentes foram mantidos. As travas já compartilhadas por `Downloads` e `Histórico` permanecem em `useAsyncLock`, ausente da cópia recebida. | Comparação com a base e cobertura de concorrência e novas tentativas nas telas. |
| `AppNavigator.js`, `HomeScreen.js` e `src/dev/` | **Remoção de recursos.** A cópia omitiu rotas e acessos da demonstração e das prévias identificadas como fictícias | **Não incorporada por regressão.** As duas prévias e seus acessos permaneceram. | Testes de navegação e retorno. |
| `ConversionProgressScreen.js`, `ConversionCompleteScreen.js` e fluxo de galeria | **Regressão em relação à principal.** A cópia manteve temporizador de progresso e dados demonstrativos que já estavam no commit | **Não incorporada por regressão.** A galeria atual mantém escolha de vídeo e qualidade e apresenta a indisponibilidade da conversão. | Os testes exigem aviso, ausência de MP3 e de conclusão simulada. |
| `SelectImagesScreen.js` e `app.json` | **Regressão em relação à principal.** A cópia ainda solicita permissão ampla antes do seletor, e seu manifesto antecede a remoção de permissões | **Não incorporada por regressão.** Seletor por item e configuração Android da principal mantidos. | Testes do seletor e configuração Expo introspectada. |
| `backend/app/jobs.py`, rotina de cancelamento e limpeza | **Regressão em relação à principal.** A cópia estava na base sem as tentativas após bloqueio de compartilhamento | **Não incorporada por regressão.** Mantidas as esperas de 50, 100 e 200 ms para WinError 32/33, o adiamento em bloqueio persistente e a continuidade do worker. | Testes Windows transitório e persistente, além de limpeza, cancelamento e timeout. |
| `package.json`, lockfile e `backend/requirements.txt` | **Remoção de ferramentas.** Na cópia faltam ESLint, Prettier e quatro pinos Python usados para testes | **Não incorporada por regressão.** Manifestos, versões nativas e testes da principal foram preservados. | Comparação de manifestos, `npm ls`, `pip check` e verificação do lockfile. |
| `HistoryScreen.js`, `index.js`, `responsive.js` e outras mudanças de estilo | **Formatação ou alteração sem benefício técnico demonstrável.** Comentários, tradução de exceção capturada e ajustes de apresentação textual | **Não incorporada por ausência de ganho funcional.** Mantida a identidade visual. | Comparação de sintaxe e inspeção da exceção capturada em Histórico. |
| `README.md`, `backend/README.md` e revisão recebida | **Melhoria de documentação.** Explicar os fluxos, o contrato JSON e as barreiras de segurança | **Incorporada com adaptações.** Os READMEs descrevem as proteções verificadas e preservam instalação, hashes dos motores, testes e uso do USB ou HTTPS. | Confronto entre as instruções recebidas e o código. |

## Segurança e correções preservadas

O Bearer, o isolamento por proprietário e as cotas autenticadas de requisições e análise foram preservados. O conjunto de identidades é limitado pela configuração a 32. Consultas de progresso, HTTP Range, criação, cancelamento e saúde autenticada usam a mesma cota geral de cada cliente. A execução local do Uvicorn desabilita cabeçalhos de proxy e escuta em loopback. O corpo POST continua limitado a 12 KiB. A política de origens mantém allowlist, validação de IP/DNS e restrição dos redirecionamentos. Fila, concorrência, duração, armazenamento e retenção continuam limitados.

A entrega revalida o caminho e tamanho antes de iniciar a leitura. O diretório do serviço deve permanecer sob controle da conta que o executa. A política existente do aplicativo para URIs `file:` do Windows e Expo Go, diretório privado, abertura, seletor SAF, compartilhamento e exclusão física permaneceu intacta. O cliente preserva SHA-256 na transferência remota normal e verificação de formato ou tamanho nos caminhos previstos de download direto e recuperação.

A estabilização anterior permanece na seleção e qualidade de mídia, preferência por mono/estéreo, job idempotente, nova tarefa após falha terminal, retomada, diário local e ausência de registros duplicados. A remoção no Histórico é de metadados. O PDF mantém seletor por item, ordenação, configurações de página, geração real, persistência, cópia e compartilhamento. A fixture JPEG e a cópia isolada do buffer no teste continuam presentes.

A validação de cabeçalho MP3 complementa o FFprobe e a decodificação. A assinatura JPEG identifica o tipo antes da leitura pela biblioteca. Uma resposta cujo corpo já começou conserva a falha de transporte e o comportamento de recuperação do cliente.

Referências de implementação e comportamento dos formatos. [Nome reservado no Python](https://docs.python.org/3.14/library/os.path.html#os.path.isreserved) · [Estrutura ID3v2.4](https://id3.org/id3v2.4.0-structure) · [Expo FileSystem SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/)

### Correções transitivas de dependências

A primeira auditoria npm desta rodada apontou seis entradas, incluindo uma alta em `ws`. A correção foi testada em uma cópia dos manifestos. O diff do lockfile resultante mudou só três entradas, todas dentro das faixas declaradas pelos pacotes que as usam. O projeto instalou `ws` 7.5.14, `terser` 5.51.4 e `node-forge` 1.4.4. O manifesto de dependências diretas, o SDK, as versões dos módulos Expo e `cross-spawn` 7.1.2 foram preservados. [Aviso de ws](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) · [Aviso de terser](https://github.com/advisories/GHSA-6jpm-p5cq-9q44) · [Aviso de node-forge](https://github.com/advisories/GHSA-w73w-hhm4-q25p)

A auditoria final de produção conta três entradas moderadas na cadeia `expo → @expo/fingerprint → minimatch`. O pacote instalado, 10.2.6, está nas faixas afetadas por dois avisos. As correções indicadas estão fora da faixa de `minimatch` aceita pelo fingerprint instalado. A alternativa automática oferecida pelo npm exige voltar o Expo ao SDK 52. [Aviso de amplificação em minimatch](https://github.com/advisories/GHSA-g3hv-75wg-m249) · [Aviso de escape em minimatch](https://github.com/advisories/GHSA-c859-jr93-m5j4)

## Testes e resultados

As portas 8081, 8765 e 8096 estavam livres antes das suítes Python. A suíte usa mídias sintéticas e as origens de teste em loopback. Os prazos, limites e testes existentes foram preservados.

| Verificação | Resultado |
| --- | --- |
| JavaScript completo | **163/163**, ante 162/162. |
| JavaScript focado, incluindo validação de imports e assets | **49/49** em PDF, navegação, Downloads e Histórico. |
| ESLint, Prettier e TypeScript | ESLint sem erros ou avisos. O Prettier sinalizou os dois arquivos JavaScript editados e também suas cópias pré-integração. Preservou-se a formatação do restante. `tsc --noEmit` exibiu a ajuda e saiu com código 1. O app é JavaScript e não tem `tsconfig.json`. |
| Python, dependências e motores | `pip check` passou. yt-dlp 2026.10.26, Deno 2.9.8, FFmpeg 9.0.2 e FFprobe 9.0.2 confirmados. |
| Python, testes novos | 24/24 focados aprovados. |
| Python, suítes completas | Antes dos patches npm, **84/84 em duas rodadas consecutivas**, ante 60/60 da finalização anterior. Tempos de 186,35 s e 192,18 s. Com o lockfile final, a primeira rodada passou 82/84 em 269,44 s. A segunda e a terceira passaram **84/84 consecutivamente**, em 242,10 s e 185,40 s. As rodadas mantiveram o aviso de depreciação do TestClient com httpx. |
| Expo Doctor | **19/20**. O único item pendente aponta `expo` 58.0.26, `expo-file-system` 58.0.14 e `expo-sharing` 58.0.23 abaixo das faixas recomendadas `~58.1.0`, `~58.0.15` e `~58.0.24`. As versões instaladas foram preservadas. |
| Configuração pública e permissões Android | SDK 58.0.0 na configuração pública. A introspecção marcou `CAMERA`, `RECORD_AUDIO`, `READ_EXTERNAL_STORAGE` e `WRITE_EXTERNAL_STORAGE` para remoção no manifesto da build própria. |
| Exportação Android e assets | Aprovada. O Metro empacotou 1.209 módulos e os 163 assets referenciados existem. Bundle Hermes com 3.200.988 bytes e SHA-256 `69a5a10fbd6f6ba8b423c50f210ff761fe157e3590bc111a6b4b2686f9f99652`. |
| npm e alertas | `npm ls --depth=0` passou. A auditoria completa e a de produção registraram três entradas moderadas, zero altas e zero críticas. O lockfile registra os três patches transitivos. |
| Git, integridade da cópia recebida e credenciais | `git diff --check` passou. Dez arquivos da árvore inicial foram editados e dois adicionados nesta rodada. Os demais 312 foram comparados byte a byte, sem remoções. Os 196 arquivos da cópia recebida mantiveram seus hashes. A busca nas alterações e no backup confirmou a ausência da credencial anterior. HEAD e índice foram preservados. |

Na primeira rodada com o lockfile final, `test_workspace_cleanup_error_does_not_stop_worker` excedeu a janela de observação de quatro segundos no estado de transferência. `test_restart_during_transfer_cleans_tasks_and_stale_private_directories` aguardou cinco segundos pelo início do GET e observou apenas o HEAD da fixture no prazo. Os mesmos testes passaram nas duas rodadas seguintes. Os dois limites de observação foram mantidos.

## Arquivos integrados

- `backend/app/storage.py` e `backend/app/jobs.py` para publicação e entrega do resultado.
- `backend/app/plans.py` e `backend/app/processor.py` para títulos e assinatura de áudio.
- `backend/app/main.py` para resposta HTTP a falhas inesperadas.
- `src/pdf/pdfGenerator.js` para assinatura JPEG.
-- Na versão analisada durante a integração, `backend/tests/test_team_integration.py` e `tests/pdf-integration.test.cjs` faziam parte da cobertura de regressão de segurança e compatibilidade. Esses arquivos foram removidos na posterior limpeza do repositório.
- `package-lock.json` para os três patches transitivos confirmados na auditoria.
- `README.md`, `backend/README.md` e este relatório para documentar o contrato observado.

## Parecer e pendências

A integração pode seguir para revisão final e homologação em aparelho. A homologação deve exercitar seleção de mídia, abertura e retorno de apps externos, compartilhamento, exportação, retomada e persistência com Expo Go do SDK 58. A cota por IP pode ser reavaliada com topologia de proxy confiável, política explícita para IPs compartilhados e testes de carga. A publicação e o aceite da entrega ficam a cargo da equipe.
