# Backend — EduDownloader

API desenvolvida em Python com FastAPI para integração com o aplicativo mobile EduDownloader.

O serviço é responsável pela análise de links de mídia, gerenciamento de tarefas de download, processamento de arquivos e disponibilização dos resultados para o aplicativo.

## Tecnologias

- Python 3.14
- FastAPI
- Uvicorn
- Deno 2.9.8
- FFmpeg 9.0.2
- FFprobe 9.0.2
- yt-dlp
- yt-dlp-ejs

## Estrutura

```text
backend/
├── app/
│   ├── __init__.py
│   ├── config.py
│   ├── egress.py
│   ├── engine.py
│   ├── engine_gate.py
│   ├── errors.py
│   ├── jobs.py
│   ├── main.py
│   ├── models.py
│   ├── plans.py
│   ├── processes.py
│   ├── processor.py
│   ├── security.py
│   └── storage.py
├── .gitignore
├── README.md
└── requirements.txt
```

## Requisitos

Antes de iniciar, instale:

- Python 3.14.
- Deno 2.9.8.
- FFmpeg e FFprobe 9.0.2.

O backend foi validado em ambiente Windows x64.

### Deno

Utilize a distribuição oficial:

https://github.com/denoland/deno/releases/tag/v2.9.8

SHA-256 do arquivo ZIP x86_64 utilizado:

```text
cba84b26e0df5ae7f74fc66b86a95b866872a86292ebd84fa1e959927edd93bf
```

### FFmpeg e FFprobe

Utilize uma distribuição compatível com Windows:

https://www.gyan.dev/ffmpeg/builds/

Versão utilizada: FFmpeg 9.0.2 Essentials.

SHA-256 do arquivo `ffmpeg-release-essentials.zip` utilizado:

```text
60f467265b1e312373dbcd92200c2618a74850f98d3d078e94296bb3fa2047ba
```

Os executáveis devem estar disponíveis no PATH ou em diretórios locais configurados por variáveis de ambiente.

## Instalação

Execute os comandos a partir da pasta `backend`.

### 1. Criar o ambiente virtual

```powershell
python -m venv .venv
```

### 2. Instalar as dependências

```powershell
$python = Join-Path $PWD '.venv/Scripts/python.exe'

& $python -m pip install --upgrade pip
& $python -m pip install -r requirements.txt
& $python -m pip check
```

## Configuração

O backend utiliza variáveis de ambiente para configurar autenticação, processamento, armazenamento e limites operacionais.

### Executáveis

Quando os executáveis não estiverem disponíveis no PATH, configure seus caminhos:

```powershell
$env:EDU_DENO = (Resolve-Path '.tools/deno/deno.exe').Path

$env:EDU_FFMPEG = (Resolve-Path '.tools/ffmpeg/ffmpeg-9.0.2-essentials_build/bin/ffmpeg.exe').Path

$env:EDU_FFPROBE = (Resolve-Path '.tools/ffmpeg/ffmpeg-9.0.2-essentials_build/bin/ffprobe.exe').Path
```

Os caminhos acima pressupõem que os executáveis foram extraídos nos diretórios indicados. Ajuste-os conforme a instalação utilizada.

### Autenticação

A API exige token de acesso para as rotas protegidas.

Para gerar um token de desenvolvimento:

```powershell
$developmentToken = & $python -c "import secrets; print(secrets.token_urlsafe(32))"

$env:EDU_CLIENT_TOKENS = @{ dev = $developmentToken } | ConvertTo-Json -Compress
```

Guarde o token gerado. Ele deverá ser informado ao aplicativo para autenticar as requisições.

Não publique tokens em arquivos versionados, capturas de tela ou documentação compartilhada.

### Diretório de armazenamento

Para definir um diretório local de dados:

```powershell
$env:EDU_DATA_DIR = Join-Path $PWD 'runtime'
```

Caso não seja configurado, o backend utiliza o diretório temporário definido por sua configuração interna.

### Principais variáveis de ambiente

| Variável | Finalidade |
|---|---|
| `EDU_CLIENT_TOKENS` | Tokens autorizados para acesso à API. |
| `EDU_DIRECT_HOSTS` | Lista de hosts autorizados para origens de mídia direta. |
| `EDU_DATA_DIR` | Diretório de armazenamento dos dados e arquivos. |
| `EDU_PORT` | Porta de execução da API. Padrão: `8765`. |
| `EDU_DENO` | Caminho do executável Deno. |
| `EDU_FFMPEG` | Caminho do executável FFmpeg. |
| `EDU_FFPROBE` | Caminho do executável FFprobe. |
| `EDU_WORKERS` | Quantidade de trabalhadores de processamento. |
| `EDU_MAX_QUEUE` | Limite de tarefas na fila. |
| `EDU_MAX_ANALYSES` | Limite de análises mantidas simultaneamente. |
| `EDU_MAX_HISTORY` | Limite de registros de histórico. |
| `EDU_ANALYSIS_SECONDS` | Limite de tempo para análise. |
| `EDU_JOB_SECONDS` | Limite de tempo para processamento de tarefas. |
| `EDU_ANALYSIS_TTL` | Tempo de retenção dos resultados de análise. |
| `EDU_RETAIN_SECONDS` | Tempo de retenção dos arquivos e dados de tarefas. |
| `EDU_MAX_FILE_MIB` | Tamanho máximo permitido por arquivo. |
| `EDU_DISK_BUDGET_MIB` | Orçamento de armazenamento em disco. |
| `EDU_MIN_FREE_MIB` | Espaço livre mínimo exigido. |
| `EDU_MEMORY_MIB` | Limite de memória do processamento. |
| `EDU_CPU_SECONDS` | Limite de tempo de CPU. |
| `EDU_MAX_DURATION` | Duração máxima de mídia permitida. |
| `EDU_MAX_RESOLUTION` | Resolução máxima permitida. |
| `EDU_RATE_LIMIT` | Limite de requisições gerais. |
| `EDU_ANALYSIS_RATE_LIMIT` | Limite de requisições de análise. |

Os valores padrão e as regras de validação são definidos pela implementação em `app/config.py`.

## Executar o backend

Com o ambiente virtual, as dependências e as variáveis configuradas:

```powershell
& $python -m app.main
```

Por padrão, a API fica disponível em:

```text
http://127.0.0.1:8765
```

A documentação interativa pode ser acessada em:

```text
http://127.0.0.1:8765/docs
```

O esquema OpenAPI fica disponível em:

```text
http://127.0.0.1:8765/openapi.json
```

## Integração com o aplicativo

Na raiz do projeto mobile, configure o endereço da API:

```env
EXPO_PUBLIC_EDU_API_BASE_URL=http://127.0.0.1:8765
```

Para emuladores Android, utilize:

```bash
adb reverse tcp:8765 tcp:8765
```

O aplicativo deve enviar o token de autenticação no cabeçalho:

```http
Authorization: Bearer SEU_TOKEN
```

O token deve ser fornecido pelo usuário na sessão do aplicativo e mantido em memória. Não o inclua em variáveis públicas ou no código versionado.

Para dispositivos físicos, configure a comunicação por uma rede adequada, utilizando HTTPS confiável.

## Endpoints

| Método | Endpoint | Finalidade |
|---|---|---|
| `GET` | `/api/v1/health` | Verificar a disponibilidade do serviço. |
| `POST` | `/api/v1/media/analyze` | Analisar um link de mídia. |
| `POST` | `/api/v1/jobs` | Criar uma tarefa de processamento. |
| `GET` | `/api/v1/jobs/{id}` | Consultar o estado de uma tarefa. |
| `POST` | `/api/v1/jobs/{id}/cancel` | Solicitar cancelamento de uma tarefa. |
| `GET` | `/api/v1/jobs/{id}/file` | Obter o arquivo processado. |

As requisições protegidas exigem autenticação por Bearer Token.

## Segurança e processamento

O backend implementa mecanismos de proteção e controle operacional, incluindo:

- Autenticação por tokens.
- Validação de origens e destinos de rede.
- Controle de limites de requisições.
- Limites de tamanho e duração de arquivos.
- Restrições de processamento e armazenamento.
- Gerenciamento de tarefas e fila.
- Validação dos arquivos processados.
- Verificação de integridade por SHA-256 no fluxo de transferência remota previsto pela aplicação.

O serviço deve ser executado em ambiente controlado. Não exponha a API diretamente à internet sem configurar uma camada adequada de HTTPS, controle de acesso e proteção de rede.

## Solução de problemas

**API não inicia**

Verifique a instalação das dependências:

```powershell
& $python -m pip check
```

**Deno, FFmpeg ou FFprobe não encontrados**

Confira os caminhos configurados em `EDU_DENO`, `EDU_FFMPEG` e `EDU_FFPROBE`, ou disponibilize os executáveis no PATH.

**Erro de autenticação**

Confirme se `EDU_CLIENT_TOKENS` foi configurado e se o token informado no aplicativo corresponde a um dos tokens autorizados.

**Aplicativo não consegue acessar o backend**

Verifique se o serviço está em execução, se a porta está correta e se o endereço configurado no aplicativo corresponde ao ambiente utilizado.

No emulador Android, confira se o redirecionamento ADB foi aplicado:

```bash
adb reverse tcp:8765 tcp:8765
```

## Finalidade

Este backend integra o projeto acadêmico EduDownloader e foi desenvolvido para fins educacionais, experimentação e aprendizado sobre APIs, processamento de mídia, autenticação, segurança e integração entre aplicações mobile e serviços independentes.