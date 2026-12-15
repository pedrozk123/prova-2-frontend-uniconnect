# Arquitetura — UniConnect

## 1. Visão geral

O UniConnect utiliza uma arquitetura de serviços
containerizados com Docker Compose.

O backend é dividido em cinco entrypoints, com
processos independentes e responsabilidades específicas.

## 2. Diagrama da arquitetura

```mermaid
flowchart TB
    Browser["Navegador"]
    AI["Cliente MCP / IA"]
    Admin["Administrador / Terminal"]

    subgraph Edge["Rede fronteira"]
        Nginx["nginx"]
        Web["_web.js - Controllers"]
        WS["_websocket.js - Events"]
        MCP["_mcp.js - Tools"]
        Grafana["grafana"]
    end

    subgraph Data["Rede dados - interna"]
        WorkerSave["_worker.js - SaveMessageJob"]
        WorkerSync["_worker.js - SyncElasticJob"]
        Command["_command.js - Commands"]
        PG["postgres"]
        Redis["redis"]
        Rabbit["rabbitmq"]
        Elastic["elasticsearch"]
        Prom["prometheus"]
    end

    Frontend["frontend - Vite build"]
    Public[("frontend_public")]
    Uploads[("uploads_data")]

    Browser -->|"8080"| Nginx
    Admin -->|"3001"| Grafana
    AI -->|"3003 /mcp"| MCP
    Admin -->|"docker compose run"| Command

    Frontend --> Public
    Public --> Nginx

    Nginx -->|"/api/"| Web
    Nginx -->|"/socket.io/"| WS

    Web --> PG
    Web --> Redis
    Web --> Elastic
    Web --> Rabbit
    Web --> Uploads

    WS --> PG
    WS --> Rabbit

    Rabbit --> WS
    Rabbit --> WorkerSave
    Rabbit --> WorkerSync

    WorkerSave --> PG
    WorkerSync --> PG
    WorkerSync --> Elastic
    WorkerSync --> Redis

    MCP --> PG
    MCP --> Elastic

    Command --> PG
    Command --> Redis
    Command --> Rabbit

    Prom -->|"Scrape /metrics"| Web
    Prom -->|"Scrape"| Rabbit
    Grafana --> Prom
```

Os serviços web, websocket, mcp e grafana também
participam da rede dados, embora estejam representados
no grupo fronteira para evitar caixas duplicadas.

## 3. Entrypoints

| Entrypoint | Serviço Docker | Unidade |
|---|---|---|
| `_web.js` | web | Controllers |
| `_websocket.js` | websocket | Events |
| `_worker.js` | worker-save-message | Jobs |
| `_worker.js` | worker-sync-elastic | Jobs |
| `_command.js` | command | Commands |
| `_mcp.js` | mcp | Tools |

Os loaders descobrem automaticamente Events,
Jobs, Commands e Tools em suas respectivas pastas.

## 4. Redes Docker

| Serviço | fronteira | dados |
|---|---|---|
| nginx | Sim | Não |
| web | Sim | Sim |
| websocket | Sim | Sim |
| mcp | Sim | Sim |
| grafana | Sim | Sim |
| worker-save-message | Não | Sim |
| worker-sync-elastic | Não | Sim |
| command | Não | Sim |
| postgres | Não | Sim |
| redis | Não | Sim |
| rabbitmq | Não | Sim |
| elasticsearch | Não | Sim |
| prometheus | Não | Sim |
| frontend | Não | Não |

O serviço frontend utiliza `network_mode: none`
durante a execução do container que copia os
arquivos compilados para o volume compartilhado.

A rede dados utiliza `internal: true`.

## 5. Portas publicadas

| Serviço | Porta no host | Porta interna |
|---|---|---|
| nginx | 8080 | 80 |
| grafana | 127.0.0.1:3001 | 3000 |
| mcp | 127.0.0.1:3003 | 3003 |

A porta do Nginx é configurável pelo APP_PORT.

PostgreSQL, Redis, RabbitMQ, Elasticsearch,
Prometheus e os processos Node da API e do
WebSocket não possuem portas publicadas diretamente.

## 6. Volumes persistentes

| Volume | Finalidade |
|---|---|
| postgres_data | Dados relacionais |
| redis_data | Cache persistente |
| rabbitmq_data | Dados do broker |
| elasticsearch_data | Índices de busca |
| frontend_public | Frontend compilado |
| prometheus_data | Métricas |
| grafana_data | Configurações do Grafana |
| uploads_data | Imagens enviadas |

## 7. Fluxo de mensagens do chat

```mermaid
sequenceDiagram
    participant A as Navegador A
    participant WS as WebSocket
    participant MQ as RabbitMQ
    participant Q as Fila dinamica
    participant W as Worker save-message
    participant DB as PostgreSQL
    participant B as Navegador B

    A->>WS: chat:message
    WS->>DB: Verificar matricula
    DB-->>WS: Matricula valida

    WS->>MQ: Publicar SaveMessageJob
    WS->>MQ: Publicar no exchange fanout

    par Distribuicao em tempo real
        MQ->>Q: Distribuir evento
        Q->>WS: Entregar evento
        WS-->>A: chat:message
        WS-->>B: chat:message
    and Persistencia assincrona
        MQ->>W: Fila save-message
        W->>DB: Persistir mensagem
        W-->>MQ: ACK
    end
```

Cada servidor WebSocket possui uma fila dinâmica
associada ao exchange fanout `chat.messages`.

O WebSocket valida a matrícula e publica os eventos.
A gravação da mensagem é responsabilidade do worker.

## 8. Fluxo de indexação

```mermaid
flowchart LR
    API["API / Command"]
    PG["PostgreSQL"]
    MQ["RabbitMQ"]
    W["Worker sync-elastic"]
    ES["Elasticsearch"]
    R["Redis"]

    API --> PG
    API -->|"SyncElasticJob"| MQ
    MQ --> W
    W --> PG
    W -->|"Indexar ou excluir"| ES
    W -->|"Invalidar cache de busca"| R
```

A indexação é assíncrona. O SyncElasticJob consulta
o estado atual do usuário e atualiza ou remove o
documento correspondente no Elasticsearch.

## 9. Cache Redis

As listagens de usuários e cursos utilizam
cache-aside com TTL de 300 segundos.

A busca de usuários também utiliza cache.

A invalidação ocorre pela troca da versão da
chave, tornando as chaves anteriores inacessíveis
às novas consultas até sua expiração.

As respostas utilizam o cabeçalho X-Cache para
indicar HIT ou MISS.

## 10. Servidor MCP

O servidor disponibiliza Streamable HTTP em:

`http://localhost:3003/mcp`

Ferramentas:

- `search_users`
- `list_courses`
- `get_user_profile`

O transporte STDIO também está disponível
por meio do argumento `--stdio`.

O servidor MCP é destinado à demonstração local
e não possui autenticação própria.

## 11. Observabilidade

O Prometheus coleta métricas da API e do RabbitMQ.

O Grafana apresenta indicadores de disponibilidade,
requisições, latência, memória e CPU.

O dashboard é provisionado pelos arquivos
presentes em `docker/grafana/`.

## 12. Frontend

O frontend utiliza React, TypeScript, Axios,
Socket.IO Client e Vite.

O build ocorre dentro do Docker e os arquivos
estáticos são copiados para o volume
`frontend_public`, montado pelo Nginx.

O frontend utiliza navegação SPA com React Router.
Não é necessário executar o Vite no host para
utilizar a aplicação compilada.