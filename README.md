# Edu Downloader

Aplicativo mobile desenvolvido com **React Native e Expo**, destinado a professores e colaboradores de instituições de ensino. O Edu Downloader reúne ferramentas para download, gerenciamento e manipulação de mídias e documentos pedagógicos em um único ambiente.

O projeto busca simplificar o acesso e a organização de materiais utilizados nas atividades educacionais, reduzindo a dependência de ferramentas externas e oferecendo uma experiência centralizada.

## Objetivo do projeto

O Edu Downloader tem como objetivo disponibilizar uma aplicação prática para auxiliar profissionais da área educacional no gerenciamento de arquivos e materiais pedagógicos.

A proposta consiste em reunir funcionalidades de download de mídias, organização de arquivos e criação de documentos PDF, priorizando a facilidade de utilização, a integridade dos arquivos e a organização das operações realizadas.

## Funcionalidades

### Download de mídia

- Inserção e validação de URLs.
- Identificação de formatos e metadados disponíveis na origem.
- Seleção de opções de download confirmadas pela origem.
- Suporte a arquivos de vídeo MP4 e áudio MP3, conforme a disponibilidade.
- Integração com backend para processamento de mídias de origens suportadas.
- Acompanhamento do progresso das operações.
- Cancelamento de operações quando suportado.
- Validação de formato e tamanho. A transferência remota normal também verifica SHA-256.
- Armazenamento local dos arquivos concluídos.

### Prévia da conversão de vídeos da galeria

- Seleção de vídeos da galeria do dispositivo.
- Exibição de informações disponíveis sobre o arquivo selecionado.
- Interface para escolha da qualidade de áudio.

Ao tocar em **Converter para áudio**, a prévia informa que a extração ainda está indisponível. O processamento real e a exportação do áudio ficam para uma versão futura.

### Criação de PDF

- Seleção de imagens da galeria.
- Visualização das imagens selecionadas.
- Remoção de imagens.
- Organização e reordenação das páginas.
- Limite de até 20 imagens por documento.
- Configuração do nome do documento.
- Definição do tamanho da página.
- Escolha da orientação.
- Configuração das margens.
- Geração do documento PDF.
- Acompanhamento do progresso da geração.
- Visualização, exportação e compartilhamento do documento gerado.

### Downloads

- Listagem dos arquivos e operações.
- Pesquisa por nome.
- Filtros por categoria.
- Exibição de status e progresso.
- Abertura de arquivos concluídos.
- Compartilhamento e exportação de arquivos disponíveis.
- Remoção de registros e gerenciamento dos arquivos.
- Estados de carregamento, erro e lista vazia.

### Histórico

- Registro das atividades realizadas.
- Histórico de downloads e documentos gerados.
- Agrupamento de registros por data.
- Filtros por tipo de atividade.
- Exibição de informações disponíveis sobre os arquivos.
- Abertura de arquivos disponíveis.
- Exclusão de registros com confirmação.

### Perfil

O perfil local apresenta Ajuda e Sobre. As opções de armazenamento detalhado e qualidade padrão indicam que ainda estão em integração.

## Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| JavaScript ES6+ | Linguagem principal |
| React 19 | Construção da interface |
| React Native 0.88 | Desenvolvimento mobile |
| Expo SDK 58 | Ambiente e ferramentas de desenvolvimento |
| React Navigation 7 | Navegação entre telas |
| Expo Image Picker | Seleção de imagens e vídeos |
| Expo File System | Gerenciamento e armazenamento de arquivos |
| Expo Image Manipulator | Manipulação de imagens |
| Expo Sharing | Compartilhamento de arquivos |
| Expo Font | Carregamento de fontes |
| pdf-lib | Geração de documentos PDF |
| @noble/hashes | Verificação de integridade SHA-256 |
| Python | Desenvolvimento do backend |
| FastAPI | Construção da API |
| FFmpeg / FFprobe | Processamento e validação de mídias |
| Deno | Ambiente JavaScript utilizado pelo motor de mídia |
| yt-dlp | Análise e obtenção de mídias de origens suportadas |

## Arquitetura do projeto

O aplicativo gera PDFs e guarda os arquivos e registros de Downloads e Histórico localmente no dispositivo. Links diretos de mídia podem ser baixados pelo aplicativo. Para origens remotas suportadas que exigem análise e processamento, o FastAPI gerencia a tarefa e entrega o resultado verificado, que o aplicativo salva na mesma biblioteca local.

- **Frontend:** responsável pela interface, navegação, seleção de arquivos, gerenciamento da biblioteca e interação com os serviços.
- **Backend:** responsável pela análise de mídias, processamento, gerenciamento de tarefas e disponibilização dos resultados verificados.

### Estrutura de diretórios

```text
EduDownloader_Mobile_Integrado/
│
├── assets/
│   ├── files/
│   ├── media/
│   ├── navigation/
│   ├── profile/
│   └── screens/
│
├── backend/
│   ├── app/
│   │   ├── config.py
│   │   ├── egress.py
│   │   ├── engine.py
│   │   ├── engine_gate.py
│   │   ├── errors.py
│   │   ├── jobs.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── plans.py
│   │   ├── processes.py
│   │   ├── processor.py
│   │   ├── security.py
│   │   └── storage.py
│   │
│   ├── tests/
│   ├── requirements.txt
│   └── README.md
│
├── docs/
│   ├── componentes.md
│   ├── downloads-historico.md
│   ├── GOAL01_IMPLEMENTACAO_VISUAL.md
│   ├── GOAL02_MOTORES_BACKEND.md
│   ├── GOAL03_DOWNLOADS_REAIS.md
│   ├── GOAL04_BIBLIOTECA_HISTORICO_PDF.md
│   └── ...
│
├── scripts/
│
├── src/
│   ├── components/
│   ├── dev/
│   ├── hooks/
│   ├── media/
│   ├── navigation/
│   ├── pdf/
│   ├── screens/
│   └── styles/
│
├── tests/
│
├── App.js
├── app.json
├── index.js
├── package.json
└── package-lock.json
```

### Organização dos diretórios

| Diretório | Responsabilidade |
|---|---|
| `assets/` | Imagens, ícones e recursos visuais. |
| `backend/` | API e processamento de mídias. |
| `docs/` | Documentação técnica, auditorias e registros de integração. |
| `scripts/` | Scripts auxiliares de desenvolvimento. |
| `src/components/` | Componentes reutilizáveis da interface. |
| `src/dev/` | Demonstrações e prévias de desenvolvimento. |
| `src/hooks/` | Hooks personalizados. |
| `src/media/` | Serviços, contratos, persistência e gerenciamento de mídias. |
| `src/navigation/` | Configuração e integração da navegação. |
| `src/pdf/` | Seleção de imagens e geração de documentos PDF. |
| `src/screens/` | Telas e módulos da aplicação. |
| `src/styles/` | Cores, tipografia, espaçamentos e estilos compartilhados. |
| `tests/` | Testes automatizados do aplicativo. |

## Navegação

A aplicação possui cinco opções principais:

1. Início
2. Downloads
3. PDF
4. Histórico
5. Perfil

A navegação utiliza React Navigation 7 e uma barra inferior compartilhada entre as telas principais.

Os fluxos de download e criação de PDF possuem etapas específicas para seleção, processamento e conclusão das operações.

## Componentes reutilizáveis

O projeto possui componentes compartilhados para manter a consistência visual e facilitar a manutenção:

- `Button`
- `Input`
- `Header`
- `BottomNavigation`
- `Card`
- `LoadingIndicator`
- `ProgressBar`
- `ErrorMessage`
- `ConfirmationDialog`

Também existem componentes auxiliares para apresentação de arquivos, filtros e informações de status.

## Backend e integração

O backend utiliza FastAPI para disponibilizar uma API independente da aplicação Expo.

Entre suas responsabilidades estão:

- Análise de URLs e identificação de mídias.
- Seleção de formatos e opções disponíveis.
- Gerenciamento de tarefas assíncronas.
- Acompanhamento de progresso.
- Cancelamento de operações.
- Processamento e validação de arquivos.
- Verificação de integridade por SHA-256.
- Entrega autenticada dos arquivos concluídos.

A API utiliza autenticação Bearer Token, limites de processamento e validação das origens permitidas.

A documentação completa de instalação, configuração, execução e endpoints está disponível em [`backend/README.md`](backend/README.md).

### Configuração da integração

O endereço da API pode ser definido pela variável:

```env
EXPO_PUBLIC_EDU_API_BASE_URL=http://127.0.0.1:8765
```

Para origens diretas autorizadas que podem utilizar o backend como alternativa:

```env
EXPO_PUBLIC_EDU_BACKEND_SOURCE_HOSTS=midias.example.org
```

Essas variáveis representam configurações públicas de conexão. **Não coloque tokens, senhas ou credenciais em variáveis `EXPO_PUBLIC_`.**

A credencial de acesso ao backend é informada na própria aplicação e mantida em memória durante a sessão.

Para homologação via USB, use uma conexão por `adb reverse`, com o Metro e a API em loopback. Para acesso pela rede, use uma origem HTTPS confiável. [Roteiro Android](docs/ESTABILIZACAO_FINAL_PRE_APRESENTACAO.md#10-ambiente-de-homologação-android)

## Identidade visual

A interface utiliza uma identidade visual baseada nas seguintes cores:

- Azul principal: `#0131CD`
- Verde-limão: `#B9FC01`
- Branco: `#FFFFFF`

A tipografia utiliza as famílias Inter e Montserrat.

Os estilos são organizados em arquivos próprios, com componentes configuráveis e suporte a diferentes dimensões de tela.

## Instalação e execução

### Pré-requisitos

- Node.js compatível com as dependências do projeto.
- npm.
- Expo Go compatível com o SDK utilizado.
- Android Studio ou dispositivo Android para execução e testes mobile.

Para utilizar o backend, também são necessários:

- Python 3.14 no ambiente documentado.
- Deno 2.9.8.
- FFmpeg e FFprobe 9.0.2.
- Dependências Python especificadas em `backend/requirements.txt`.

### 1. Clonar o repositório

```bash
git clone https://github.com/EmillyDelf/EduDownloader_DesenvolvimentoMobile.git
```

### 2. Entrar na pasta do projeto

```bash
cd EduDownloader_DesenvolvimentoMobile
```

### 3. Instalar as dependências

```bash
npm ci
```

### 4. Iniciar a aplicação

```bash
npx expo start
```

Após iniciar o servidor, utilize o QR Code apresentado no terminal para abrir a aplicação em um ambiente compatível.

Para executar diretamente em uma plataforma:

```bash
npm run android
```

```bash
npm run ios
```

```bash
npm run web
```

A execução Web é experimental. Os fluxos de armazenamento e gerenciamento de arquivos foram desenvolvidos prioritariamente para Android e iOS.

### Configuração do backend

Para configurar e iniciar o backend, consulte:

[`backend/README.md`](backend/README.md)

O documento apresenta os procedimentos de instalação das dependências, configuração dos motores, criação de credenciais e execução da API.

## Testes

O projeto possui testes automatizados para verificar componentes, navegação, contratos, gerenciamento de arquivos, downloads e geração de documentos PDF.

Para executar os testes JavaScript:

```bash
npm test
```

Os comandos abaixo verificam o lint do aplicativo e a formatação do código JavaScript e das configurações.

```bash
npm run lint
npm run format:check
```

Para executar os testes Python do backend, após instalar as dependências e configurar os motores necessários:

```bash
cd backend
python -m pytest -q
```

Os testes automatizados devem ser complementados por validações em dispositivos físicos ou emuladores, especialmente para operações de armazenamento, compartilhamento, download e permissões.

## Segurança e privacidade

O projeto adota mecanismos de proteção para operações de mídia e gerenciamento de arquivos, incluindo:

- Autenticação Bearer e cotas por cliente autenticado. A análise tem uma cota própria.
- Validação de origens e endereços de destino no backend, com DNS validado e conexão pelo IP aprovado.
- Limite de 12 KiB no corpo das requisições POST da API, além de limites de tamanho, duração e concorrência das tarefas.
- Inspeção com FFprobe e amostras de decodificação no backend. Os MP3 transcodificados também passam por uma checagem de cabeçalho, e o gerador de PDF confere a assinatura da imagem JPEG intermediária antes de entregá-la à biblioteca pdf-lib.
- Verificação de SHA-256 na transferência remota normal. O download direto e alguns caminhos de recuperação têm validação de formato ou tamanho.
- Armazenamento do app em diretórios gerenciados localmente. O backend confere o arquivo regular e exclusivo da tarefa antes de publicar e entregar o resultado.
- Limpeza de temporários e respostas genéricas para falhas HTTP inesperadas antes do início da resposta. Os erros operacionais conhecidos mantêm seus códigos.

A disponibilização do backend em rede deve utilizar HTTPS, controle de acesso e gerenciamento adequado de credenciais.

[Relatório da integração final da equipe](docs/INTEGRACAO_FINAL_EQUIPE.md)

## Desenvolvimento

O Edu Downloader foi desenvolvido de forma colaborativa, com divisão de responsabilidades entre os integrantes da equipe e integração das funcionalidades em uma aplicação principal.

O desenvolvimento prioriza organização modular, componentes reutilizáveis, consistência visual, integridade dos arquivos e facilidade de manutenção.

## Projeto acadêmico

**Edu Downloader — Desenvolvimento Mobile**

Projeto desenvolvido como atividade acadêmica da disciplina de Desenvolvimento Mobile.
