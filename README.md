# EduDownloader

Aplicativo mobile desenvolvido para facilitar o download e o gerenciamento de mídias, a organização de arquivos e a criação de documentos PDF. O projeto combina uma aplicação em React Native com Expo e um backend em Python, oferecendo uma experiência integrada para as principais operações de mídia.

O **EduDownloader** foi desenvolvido como projeto acadêmico, com foco em desenvolvimento mobile, integração entre frontend e backend, gerenciamento de arquivos e organização de código.

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Requisitos](#requisitos)
- [Instalação e execução](#instalação-e-execução)
- [Configuração do backend](#configuração-do-backend)
- [Equipe de desenvolvimento](#equipe-de-desenvolvimento)
- [Natureza acadêmica](#natureza-acadêmica)

## Funcionalidades

### Downloads de mídia

- Análise de URLs e identificação de informações sobre mídias.
- Consulta de formatos disponíveis para origens compatíveis.
- Seleção de opções de download.
- Download de arquivos nos formatos MP4 e MP3, conforme a disponibilidade da origem.
- Acompanhamento do progresso das operações.
- Validação de arquivos recebidos e verificação de integridade por SHA-256 nos fluxos remotos compatíveis.
- Armazenamento dos arquivos na biblioteca local.

### Gerenciamento de arquivos

- Listagem dos arquivos disponíveis.
- Pesquisa por nome e filtragem por categoria.
- Visualização de informações e status.
- Abertura, compartilhamento, exportação e remoção de arquivos.
- Estados de carregamento, erro e lista vazia.

### Criação de documentos PDF

- Seleção de imagens da galeria.
- Organização e reordenação das imagens.
- Remoção de imagens selecionadas.
- Limite de até 20 imagens por documento.
- Configuração do nome, tamanho, orientação e margens.
- Geração do documento PDF.
- Acompanhamento do processamento.
- Visualização e compartilhamento do arquivo gerado.

### Histórico

- Registro das operações de download e criação de PDFs.
- Organização dos registros por data.
- Filtros e consulta do histórico.
- Visualização dos detalhes das operações.
- Acesso aos arquivos disponíveis.
- Remoção de registros com confirmação.

### Conversão de vídeos

O aplicativo possui uma interface para seleção e visualização de vídeos da galeria, com opções relacionadas à qualidade de áudio.

**Estado atual:** a extração e a exportação efetiva do áudio a partir dos vídeos da galeria ainda não estão implementadas. A interface apresenta essa limitação ao usuário.

## Tecnologias

### Aplicativo mobile

| Tecnologia | Finalidade |
|---|---|
| [JavaScript](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript) | Linguagem principal da aplicação |
| [React](https://react.dev/) | Construção das interfaces |
| [React Native](https://reactnative.dev/) | Desenvolvimento mobile multiplataforma |
| [Expo SDK 58](https://docs.expo.dev/) | Ambiente e ferramentas de desenvolvimento |
| [React Navigation 7](https://reactnavigation.org/) | Navegação entre telas |
| [Expo Image Picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/) | Seleção de imagens e vídeos |
| [Expo File System](https://docs.expo.dev/versions/latest/sdk/filesystem/) | Gerenciamento de arquivos |
| [Expo Image Manipulator](https://docs.expo.dev/versions/latest/sdk/imagemanipulator/) | Manipulação de imagens |
| [Expo Sharing](https://docs.expo.dev/versions/latest/sdk/sharing/) | Compartilhamento de arquivos |
| [pdf-lib](https://pdf-lib.js.org/) | Geração de documentos PDF |
| [@noble/hashes](https://github.com/paulmillr/noble-hashes) | Verificação de integridade por SHA-256 |

### Backend

| Tecnologia | Finalidade |
|---|---|
| [Python](https://www.python.org/) | Linguagem do backend |
| [FastAPI](https://fastapi.tiangolo.com/) | Construção da API |
| [yt-dlp](https://github.com/yt-dlp/yt-dlp) | Análise e processamento de origens de mídia compatíveis |
| [FFmpeg](https://ffmpeg.org/) | Ferramentas de processamento de mídia |
| [FFprobe](https://ffmpeg.org/ffprobe.html) | Inspeção de arquivos de mídia |
| [Deno](https://deno.com/) | Ambiente utilizado pelo mecanismo de suporte do yt-dlp |

## Arquitetura

O EduDownloader utiliza uma arquitetura dividida entre aplicativo mobile e serviço backend.

**Aplicativo mobile — React Native e Expo**

Responsável pela interface, navegação, seleção de arquivos, interação com o usuário, armazenamento local e apresentação do andamento das operações.

**Backend — Python e FastAPI**

Responsável pelas operações remotas que exigem análise ou processamento de mídia, incluindo comunicação com ferramentas especializadas e disponibilização dos arquivos resultantes.

**Persistência e arquivos**

Os documentos PDF e os registros da biblioteca e do histórico são gerenciados localmente pelo aplicativo. Nos fluxos remotos, o backend processa a solicitação e disponibiliza o resultado para que o aplicativo realize o armazenamento local.

Essa separação mantém as responsabilidades organizadas e facilita a manutenção dos diferentes módulos.

## Estrutura do projeto

O código está organizado em áreas de responsabilidade:

| Diretório ou arquivo | Responsabilidade |
|---|---|
| `src/components/` | Componentes reutilizáveis da interface |
| `src/dev/` | Telas e recursos de demonstração |
| `src/hooks/` | Hooks personalizados |
| `src/media/` | Contratos, biblioteca, arquivos e operações de mídia |
| `src/navigation/` | Configuração da navegação |
| `src/pdf/` | Geração de documentos PDF |
| `src/screens/` | Telas e fluxos da aplicação |
| `src/styles/` | Estilos compartilhados |
| `backend/app/` | Implementação da API e serviços do backend |
| `assets/` | Recursos visuais e arquivos estáticos |
| `App.js` | Ponto de entrada da aplicação |
| `package.json` | Dependências e comandos do projeto |

## Requisitos

Para executar o projeto, são necessários:

- Node.js e npm.
- Git.
- Ambiente compatível com React Native e Expo.
- Python para executar o backend.
- Deno, FFmpeg e FFprobe para os recursos de processamento de mídia do backend.

As versões e instruções específicas do backend estão documentadas em [`backend/README.md`](backend/README.md).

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

### 3. Configurar o aplicativo

Crie um arquivo `.env` na raiz do projeto, caso ainda não exista, e configure a URL do backend:

```env
EXPO_PUBLIC_EDU_API_BASE_URL=http://127.0.0.1:8765
EXPO_PUBLIC_EDU_BACKEND_SOURCE_HOSTS=midias.example.org
```

Substitua o domínio de exemplo pelos hosts autorizados que serão utilizados no ambiente.

Não coloque tokens, senhas ou outras credenciais privadas em variáveis com prefixo `EXPO_PUBLIC_`, pois elas podem ser disponibilizadas ao aplicativo.

### 4. Iniciar o aplicativo

```bash
npx expo start
```

Comandos alternativos:

```bash
npm run android
npm run ios
npm run web
```

A execução em navegador é experimental; os recursos de armazenamento foram projetados prioritariamente para Android e iOS.

## Configuração do backend

O backend possui dependências e requisitos próprios.

Consulte [`backend/README.md`](backend/README.md) para obter as instruções de:

- Preparação do ambiente Python.
- Instalação das dependências.
- Configuração do Deno.
- Instalação do FFmpeg e FFprobe.
- Variáveis de ambiente.
- Inicialização da API.
- Endpoints e orientações de segurança.

Para desenvolvimento em dispositivo Android conectado por USB, pode ser necessário configurar o encaminhamento da porta:

```bash
adb reverse tcp:8765 tcp:8765
```

Em dispositivos conectados pela rede, utilize um endereço acessível pelo aparelho e uma conexão HTTPS confiável quando aplicável.

## Equipe de desenvolvimento

O EduDownloader foi desenvolvido colaborativamente por três integrantes, com responsabilidades distribuídas entre desenvolvimento funcional, interface e organização visual da aplicação.

| Desenvolvedor | Responsabilidades |
|---|---|
| **John Harrison** — [@JohnHarrison-br](https://github.com/JohnHarrison-br) | Desenvolvimento das funcionalidades de download de mídia e gerenciamento do histórico. Participação na prototipação das interfaces e na construção do Design System, em colaboração com Emilly Vitória. |
| **Paulo Dev** — [@PauloDevPH](https://github.com/PauloDevPH) | Desenvolvimento das funcionalidades relacionadas à conversão de vídeos e à área de perfil. |
| **Emilly Vitória** — [@EmillyDelf](https://github.com/EmillyDelf) | Desenvolvimento do módulo de criação de PDFs, da tela inicial (Home), implementação de mecanismos de segurança do aplicativo e desenvolvimento da interface. Participação na prototipação das interfaces e na construção do Design System, em colaboração com John Harrison. |

Os perfis estão vinculados diretamente às respectivas contas no GitHub.

## Natureza acadêmica

Este projeto foi desenvolvido para fins acadêmicos e educacionais, como atividade prática de aprendizado e aplicação de conhecimentos em desenvolvimento mobile e integração de sistemas.

O projeto possui finalidade educacional e não foi desenvolvido com propósito comercial.

---

**EduDownloader**  
Projeto acadêmico de Desenvolvimento Mobile.

Desenvolvido com React Native, Expo e Python.