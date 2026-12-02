# EduDownloader

Aplicativo mobile desenvolvido em React Native e Expo para auxiliar professores e colaboradores de instituições de ensino no gerenciamento de downloads de mídia, criação de documentos PDF e organização de arquivos.

O projeto integra recursos locais do dispositivo a um backend em Python para processar solicitações de download de mídias provenientes de origens suportadas.

## Funcionalidades

### Downloads de mídia
- Análise de links de mídia compatíveis.
- Identificação de formatos e metadados disponíveis.
- Seleção entre opções de mídia retornadas pela análise.
- Download de arquivos nos formatos MP4 e MP3, conforme disponibilidade da origem.
- Acompanhamento do progresso das operações.
- Validação dos arquivos recebidos.
- Armazenamento dos arquivos no dispositivo.
- Integração com backend para origens que exigem processamento remoto.

### Criação de PDF
- Seleção de imagens da galeria.
- Pré-visualização das imagens selecionadas.
- Remoção e reordenação de imagens.
- Limite de até 20 imagens por documento.
- Personalização do nome do arquivo.
- Configuração de tamanho, orientação e margens.
- Geração e acompanhamento do processamento.
- Visualização, exportação e compartilhamento do PDF gerado.

### Downloads e histórico
- Listagem dos arquivos disponíveis.
- Pesquisa por nome.
- Filtros por categoria e situação.
- Exibição de informações de progresso.
- Acesso aos arquivos armazenados.
- Compartilhamento e exportação.
- Remoção de arquivos e registros.
- Histórico organizado por data, com detalhes das operações.

### Perfil e interface
- Área de perfil local.
- Telas de ajuda e informações sobre o aplicativo.
- Interface adaptada para dispositivos móveis.
- Componentes reutilizáveis.
- Identidade visual baseada nas cores azul, verde-limão e branco.

> **Observação:** a interface de seleção de vídeos da galeria e a opção de conversão para áudio representam uma funcionalidade ainda em desenvolvimento. A extração e exportação de áudio desses vídeos não devem ser consideradas funcionalidades concluídas.

## Tecnologias utilizadas

### Aplicativo mobile
- JavaScript (ES6+)
- React 19.3
- React Native 0.88.1
- Expo SDK 58
- React Navigation 7
- Expo Image Picker
- Expo File System
- Expo Image Manipulator
- Expo Sharing
- Expo Font
- PDF-lib
- @noble/hashes
- ESLint
- Prettier

### Backend
- Python 3.14
- FastAPI
- Uvicorn
- Deno
- FFmpeg e FFprobe
- yt-dlp
- yt-dlp-ejs

## Arquitetura

O EduDownloader utiliza uma arquitetura dividida entre o aplicativo mobile e uma API independente.

**Aplicativo mobile**
- Gerencia a navegação e a interface.
- Permite selecionar e organizar imagens.
- Gera documentos PDF.
- Gerencia os registros e arquivos locais.
- Apresenta o histórico das operações.
- Realiza a comunicação autenticada com o backend quando necessário.

**Backend**
- Analisa links de mídia.
- Identifica opções disponíveis nas origens suportadas.
- Gerencia solicitações de processamento por meio de tarefas.
- Acompanha o progresso e permite solicitar cancelamento.
- Processa e valida arquivos.
- Disponibiliza os resultados para o aplicativo.

Os documentos PDF e os registros de arquivos são gerenciados localmente pelo aplicativo. Os downloads que exigem análise ou processamento remoto utilizam a API.

## Estrutura do projeto

```text
EduDownloader/
├── assets/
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
│   │   ├── storage.py
│   │   └── __init__.py
│   ├── .gitignore
│   ├── README.md
│   └── requirements.txt
├── docs/
│   ├── auditoria-backend-mobile.md
│   ├── FINALIZACAO_TECNICA.md
│   └── INTEGRACAO_FINAL_EQUIPE.md
├── src/
│   ├── components/
│   ├── dev/
│   ├── hooks/
│   ├── media/
│   ├── navigation/
│   ├── pdf/
│   ├── screens/
│   └── styles/
├── .prettierrc.json
├── App.js
├── app.json
├── eslint.config.js
├── index.js
├── package.json
├── package-lock.json
└── LICENSE
```

## Requisitos

Para executar o aplicativo:

- Node.js e npm.
- Ambiente compatível com Expo SDK 58.
- Android Studio ou dispositivo Android para execução mobile.

Para executar o backend:

- Python 3.14.
- Deno 2.9.8.
- FFmpeg e FFprobe 9.0.2.

As instruções completas de instalação e configuração do backend estão em [`backend/README.md`](backend/README.md).

## Instalação e execução

### 1. Clonar o repositório

```bash
git clone https://github.com/EmillyDelf/EduDownloader_DesenvolvimentoMobile.git
cd EduDownloader_DesenvolvimentoMobile
```

### 2. Instalar as dependências

```bash
npm ci
```

### 3. Iniciar o aplicativo

```bash
npx expo start
```

Comandos adicionais:

```bash
npm run android
npm run ios
npm run web
```

A execução web possui caráter experimental. Os recursos de armazenamento e integração com o dispositivo são prioritariamente direcionados ao ambiente mobile.

## Configuração do backend

O backend precisa ser iniciado separadamente para disponibilizar os recursos de análise e processamento remoto de mídia.

Consulte o guia técnico:

[`backend/README.md`](backend/README.md)

O endereço padrão da API local utilizado pelo aplicativo é:

```env
EXPO_PUBLIC_EDU_API_BASE_URL=http://127.0.0.1:8765
```

Para utilizar o backend com um emulador Android conectado por ADB:

```bash
adb reverse tcp:8765 tcp:8765
```

Em dispositivos físicos, a comunicação deve utilizar uma configuração de rede adequada e conexão HTTPS confiável.

A autenticação da API utiliza token Bearer. O token não deve ser armazenado em variáveis públicas `EXPO_PUBLIC_` nem incluído no repositório.

## Qualidade e padronização

O projeto utiliza ESLint para análise estática e Prettier para padronização do código.

Executar o lint:

```bash
npm run lint
```

Verificar a formatação:

```bash
npm run format:check
```

## Documentação adicional

- [Auditoria do backend mobile](docs/auditoria-backend-mobile.md)
- [Finalização técnica](docs/FINALIZACAO_TECNICA.md)
- [Integração final da equipe](docs/INTEGRACAO_FINAL_EQUIPE.md)
- [Documentação técnica do backend](backend/README.md)

## Licença e finalidade

Projeto desenvolvido com finalidade acadêmica e educacional, voltado ao aprendizado e à aplicação prática de desenvolvimento mobile, integração entre aplicações e serviços backend.

Consulte o arquivo [LICENSE](LICENSE) para informações sobre a licença do projeto.