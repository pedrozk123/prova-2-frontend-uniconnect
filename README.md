# UniConnect — Plataforma Acadêmica

Projeto desenvolvido para a Prova 2 da disciplina
de Desenvolvimento Frontend — UNIFAAT.

## 1. Identificação

| Campo | Informação |
|---|---|
| Aluno | Pedro Alves |
| RA | 6325073 |
| GitHub | pedrozk123 |
| Modalidade | Individual |
| Projeto | UniConnect |

Repositório:
https://github.com/pedrozk123/prova-2-frontend-uniconnect

## 2. Sobre o projeto

O UniConnect é uma plataforma acadêmica que permite
a interação entre estudantes por meio de uma
aplicação web integrada a serviços de backend.

### Funcionalidades

- Cadastro e autenticação de usuários.
- Listagem paginada de usuários.
- Edição e exclusão do próprio perfil.
- Upload de foto de perfil.
- Gerenciamento de endereços.
- Cadastro e gerenciamento de cursos.
- Matrículas em cursos.
- Chat em tempo real por curso.
- Histórico de mensagens.
- Indicadores de usuários online e digitação.
- Busca de usuários com Elasticsearch.
- Cache de consultas com Redis.
- Processamento assíncrono com RabbitMQ.
- Ferramentas MCP.
- Monitoramento com Prometheus e Grafana.

## 3. Tecnologias utilizadas

### Frontend

- React
- TypeScript
- ECMAScript
- Vite
- Axios
- React Router
- Socket.IO Client
- Lucide React

### Backend

- Node.js
- Express
- Sequelize
- Zod
- JSON Web Token (JWT)
- bcrypt
- Multer
- Socket.IO
- Model Context Protocol SDK

### Infraestrutura

- Docker
- Docker Compose
- Nginx
- PostgreSQL
- Redis
- RabbitMQ
- Elasticsearch
- Prometheus
- Grafana

## 4. Documentação técnica

- [Modelo de dados](docs/modelo.md)
- [Arquitetura do sistema](docs/arquitetura.md)

Os documentos apresentam os diagramas de entidades,
serviços, redes e fluxos de processamento.

## 5. Pré-requisitos

- Git
- Docker
- Docker Compose

Não é necessário instalar Node.js no computador
para executar a aplicação completa pelo Docker.

## 6. Instalação e execução

### 6.1. Clonar o repositório

```bash
git clone https://github.com/pedrozk123/prova-2-frontend-uniconnect.git
cd prova-2-frontend-uniconnect
```

### 6.2. Configurar variáveis de ambiente

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

No Linux ou macOS:

```bash
cp .env.example .env
```

O arquivo .env contém as configurações locais
dos serviços e não deve ser versionado.

As credenciais do arquivo .env.example são
destinadas exclusivamente ao desenvolvimento.

### 6.3. Construir e iniciar os serviços

```bash
docker compose up -d --build
```

A primeira execução pode demorar alguns minutos
devido ao download das imagens e à construção
dos containers.

### 6.4. Verificar os containers

```bash
docker compose ps -a
```

O serviço frontend deve finalizar com Exited (0),
pois sua responsabilidade é disponibilizar os
arquivos compilados no volume compartilhado.

Os demais serviços principais devem permanecer
em execução.

### 6.5. Executar migrations

As migrations são executadas automaticamente
durante a inicialização da API.

Também podem ser executadas manualmente:

```bash
docker compose run --rm command node _command.js migrate
```

### 6.6. Popular o banco de dados

```bash
docker compose run --rm command node _command.js seed
```

O seed prepara dados de demonstração para
usuários, endereços, cursos, matrículas e mensagens.

A indexação dos usuários no Elasticsearch é
realizada de forma assíncrona pelo worker.

### 6.7. Acessar a aplicação

| Serviço | Endereço |
|---|---|
| UniConnect | http://localhost:8080 |
| API Health | http://localhost:8080/api/health |
| Grafana | http://localhost:3001 |
| MCP | http://localhost:3003/mcp |
| MCP Health | http://localhost:3003/health |

## 7. Credenciais de demonstração

Após executar o seed em um banco novo:

| Campo | Valor |
|---|---|
| E-mail | pedro@uniconnect.test |
| Senha | Teste@123456 |

Segundo usuário:

| Campo | Valor |
|---|---|
| E-mail | maria@uniconnect.test |
| Senha | Teste@123456 |

Essas credenciais são fictícias e destinadas
exclusivamente à demonstração local.

O seed preserva usuários já existentes,
incluindo suas senhas atuais.

### Grafana

As credenciais são definidas no arquivo .env.

Valores padrão de desenvolvimento:

- Usuário: admin
- Senha: grafana_dev

## 8. Estrutura do projeto

```text
prova-2-frontend-uniconnect/
├── docker/
│   ├── frontend/
│   ├── grafana/
│   ├── nginx/
│   ├── node/
│   └── prometheus/
├── docs/
│   ├── arquitetura.md
│   └── modelo.md
├── screenshots/
├── src/
│   ├── backend/
│   │   ├── app/
│   │   │   ├── Commands/
│   │   │   ├── Events/
│   │   │   ├── Http/
│   │   │   ├── Jobs/
│   │   │   ├── Models/
│   │   │   ├── Services/
│   │   │   └── Tools/
│   │   ├── database/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── _web.js
│   │   ├── _websocket.js
│   │   ├── _worker.js
│   │   ├── _command.js
│   │   └── _mcp.js
│   └── frontend/
│       └── src/
│           ├── api/
│           ├── components/
│           ├── contexts/
│           ├── hooks/
│           ├── models/
│           └── views/
├── .env.example
├── .dockerignore
├── .gitignore
├── docker-compose.yml
└── README.md
```

## 9. Docker e serviços

| Serviço | Responsabilidade |
|---|---|
| frontend | Build e disponibilização dos arquivos estáticos |
| nginx | Proxy reverso e entrega do frontend |
| web | API REST |
| websocket | Comunicação em tempo real |
| worker-save-message | Persistência de mensagens |
| worker-sync-elastic | Indexação e invalidação de cache |
| command | Execução de comandos administrativos |
| mcp | Disponibilização de ferramentas MCP |
| postgres | Banco de dados relacional |
| redis | Cache |
| rabbitmq | Mensageria |
| elasticsearch | Busca de usuários |
| prometheus | Coleta de métricas |
| grafana | Visualização de métricas |

O serviço command utiliza o profile cli e é
executado sob demanda.

### 9.1. Volumes

| Volume | Responsabilidade |
|---|---|
| postgres_data | Persistência do PostgreSQL |
| redis_data | Persistência do Redis |
| rabbitmq_data | Dados do RabbitMQ |
| elasticsearch_data | Índices do Elasticsearch |
| frontend_public | Arquivos compilados do frontend |
| uploads_data | Imagens dos usuários |
| prometheus_data | Métricas coletadas |
| grafana_data | Dados do Grafana |

### 9.2. Redes

A rede fronteira permite a comunicação entre
o proxy reverso e os serviços de aplicação.

A rede dados utiliza internal: true e concentra
os serviços de armazenamento, mensageria,
processamento e monitoramento.

Os serviços de dados não possuem portas
publicadas diretamente no host.

## 10. API REST

O Nginx encaminha as requisições /api/
para o serviço web.

### 10.1. Endpoints públicos

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | /api/health | Saúde da API |
| POST | /api/users | Cadastro |
| POST | /api/login | Autenticação |

### 10.2. Endpoints protegidos

| Método | Endpoint | Finalidade |
|---|---|---|
| POST | /api/logout | Encerrar sessão |
| GET | /api/users | Listar usuários |
| GET | /api/me | Consultar perfil |
| PUT | /api/me | Atualizar perfil |
| DELETE | /api/me | Excluir conta |
| POST | /api/me/photo | Enviar foto |
| GET | /api/uploads/:filename | Recuperar imagem |
| GET | /api/me/addresses | Listar endereços |
| POST | /api/me/addresses | Criar endereço |
| PUT | /api/me/addresses/:id | Atualizar endereço |
| DELETE | /api/me/addresses/:id | Excluir endereço |
| GET | /api/courses | Listar cursos |
| GET | /api/courses/:id | Consultar curso |
| POST | /api/courses | Criar curso |
| PUT | /api/courses/:id | Atualizar curso |
| DELETE | /api/courses/:id | Excluir curso |
| GET | /api/me/courses | Listar matrículas |
| POST | /api/me/courses | Realizar matrícula |
| DELETE | /api/me/courses/:courseId | Cancelar matrícula |
| GET | /api/search/users | Buscar usuários |

### 10.3. Paginação

As listagens paginadas utilizam os parâmetros
page e limit.

Exemplo:

```text
GET /api/users?page=1&limit=10
```

Formato da resposta:

```json
{
  "page": 1,
  "limit": 10,
  "total": 15,
  "next": 2,
  "data": []
}
```

O array data acima está vazio apenas para
simplificar a representação do formato.

Quando não existe uma próxima página,
o campo next retorna null.

### 10.4. Autenticação

A autenticação utiliza JWT armazenado no
cookie auth_token.

O cookie possui:

- HttpOnly.
- SameSite Strict.
- Secure quando NODE_ENV é production.
- Expiração de 24 horas.

O middleware valida o token e verifica se
o usuário ainda existe no banco.

As operações contextuais utilizam a identidade
do usuário autenticado.

### 10.5. Códigos HTTP

| Código | Significado |
|---|---|
| 200 | Operação realizada |
| 201 | Recurso criado |
| 204 | Operação sem conteúdo |
| 400 | Dados inválidos |
| 401 | Autenticação necessária ou inválida |
| 404 | Recurso não encontrado |
| 409 | Conflito de cadastro ou matrícula |
| 413 | Arquivo acima do limite |
| 500 | Erro interno |

## 11. WebSocket e chat

O chat utiliza Socket.IO e salas associadas
aos cursos.

O acesso à sala depende da matrícula
do usuário no respectivo curso.

### Eventos enviados pelo cliente

| Evento | Finalidade |
|---|---|
| chat:join | Entrar na sala do curso |
| chat:message | Enviar mensagem |
| chat:typing | Informar digitação |

### Eventos recebidos pelo cliente

| Evento | Finalidade |
|---|---|
| chat:joined | Confirmar entrada |
| chat:history | Histórico de mensagens |
| chat:message | Receber mensagem |
| chat:online | Usuários online |
| chat:typing | Indicador de digitação |
| chat:error | Informar erro |

O exchange fanout chat.messages distribui
eventos aos servidores WebSocket.

Cada servidor possui uma fila dinâmica
associada ao exchange.

As mensagens são persistidas pelo worker,
sem realizar a gravação diretamente no
handler do evento de envio.

## 12. RabbitMQ e Workers

### Fila save-message

Responsável pela persistência de mensagens
no PostgreSQL.

Job:

- SaveMessageJob

### Fila sync-elastic

Responsável pela sincronização de usuários
com Elasticsearch e operações auxiliares.

Jobs:

- SyncElasticJob
- WelcomeUserJob

Os workers são executados em containers
independentes.

As mensagens das filas de Jobs são publicadas
com persistência e confirmação do broker.

O consumidor realiza ACK após a execução
bem-sucedida do Job.

## 13. Elasticsearch

O Elasticsearch mantém um índice de usuários
contendo apenas informações públicas:

- ID.
- Nome.
- Referência da foto.

A busca utiliza multi_match, fuzziness
e paginação.

Exemplo:

```text
GET /api/search/users?q=Pedro&page=1&limit=10
```

A indexação é atualizada de forma assíncrona
pelo SyncElasticJob.

Para solicitar a reindexação dos usuários:

```bash
docker compose run --rm command node _command.js reindex
```

## 14. Redis

O Redis é utilizado como cache para:

- Listagem de usuários.
- Listagem de cursos.
- Busca de usuários.

O padrão utilizado é cache-aside,
com TTL de 300 segundos.

As respostas das consultas em cache utilizam
o cabeçalho X-Cache:

- MISS: consulta à origem dos dados.
- HIT: resposta recuperada do Redis.

A invalidação utiliza versões de chaves.

Para invalidar os caches:

```bash
docker compose run --rm command node _command.js cache:clear
```

## 15. Commands

Os comandos são descobertos automaticamente
pelo loader de Commands.

Para listar os comandos:

```bash
docker compose run --rm command node _command.js list
```

| Command | Finalidade |
|---|---|
| migrate | Executar migrations pendentes |
| seed | Popular dados de demonstração |
| reindex | Solicitar reindexação de usuários |
| cache:clear | Invalidar caches |

## 16. Factories e loaders

O backend utiliza factories para padronizar
as unidades de execução.

### Factories

- createEvent
- createJob
- createTool

### Loaders

- loadEvents
- loadJobs
- loadTools
- loadCommands

Os loaders realizam a descoberta dos arquivos
e o carregamento das unidades de execução.

## 17. MCP — Model Context Protocol

O servidor MCP utiliza Streamable HTTP.

Endpoint:

```text
http://localhost:3003/mcp
```

A porta é publicada exclusivamente no localhost.

### Ferramentas

| Tool | Argumentos | Finalidade |
|---|---|---|
| search_users | query | Buscar usuários pelo nome |
| list_courses | limit | Listar cursos |
| get_user_profile | userId | Consultar perfil público |

Os argumentos são validados com Zod.

### Teste automatizado

```bash
docker compose exec -T mcp node utils/testMcp.js
```

O script realiza:

- Conexão HTTP.
- Descoberta de ferramentas.
- Execução das três Tools.
- Validação de argumento inválido.

O transporte STDIO também está disponível
por meio do argumento --stdio.

O servidor MCP é destinado ao ambiente
local de demonstração e não possui
autenticação própria.

## 18. Monitoramento

O Prometheus coleta métricas da API
e do RabbitMQ.

O Grafana possui um dashboard provisionado
com os seguintes indicadores:

- Disponibilidade da API.
- Total de requisições HTTP.
- Taxa de requisições.
- Latência média.
- Consumo de memória.
- Utilização de CPU.
- Disponibilidade do RabbitMQ.

O dashboard pode ser acessado em:

http://localhost:3001

### Evidência

![Dashboard Grafana](screenshots/grafana-dashboard.png)

## 19. Frontend e TypeScript

O frontend utiliza React com TypeScript
em modo strict.

A comunicação HTTP é centralizada
em uma instância Axios.

A autenticação é gerenciada por contexto
e rotas protegidas.

### Generics

A aplicação utiliza tipagem genérica em:

- PaginatedResponse<T>
- usePagination<T>
- SearchResponse<T>

As interfaces permitem reutilizar estruturas
de resposta e componentes de paginação
para diferentes entidades.

### Recursos ECMAScript

São utilizados recursos como:

- async e await.
- Arrow functions.
- Destructuring.
- Spread operator.
- Template literals.
- Optional chaining.
- Nullish coalescing.
- Map e Set.
- Módulos ES.
- Métodos de arrays.

### Evidência

![Dashboard UniConnect](screenshots/frontend-dashboard.png)

## 20. Evidências de validação

Os resultados abaixo foram obtidos durante
os testes locais de desenvolvimento.

### 20.1. Containers

Comando:

```bash
docker compose ps -a
```

Resultado observado:

- 13 containers presentes.
- Frontend finalizado com Exited (0).
- PostgreSQL healthy.
- Redis healthy.
- RabbitMQ healthy.
- Elasticsearch healthy.
- API healthy.
- MCP healthy.
- Demais serviços principais em execução.

### 20.2. Isolamento da rede fronteira

Comando:

```bash
docker network inspect uniconnect_fronteira --format '{{range .Containers}}{{println .Name}}{{end}}'
```

Resultado:

```text
uniconnect-grafana-1
uniconnect-websocket-1
uniconnect-nginx-1
uniconnect-mcp-1
uniconnect-web-1
```

### 20.3. Isolamento da rede dados

Comando:

```bash
docker network inspect uniconnect_dados --format '{{range .Containers}}{{println .Name}}{{end}}'
```

Resultado:

```text
uniconnect-grafana-1
uniconnect-redis-1
uniconnect-prometheus-1
uniconnect-websocket-1
uniconnect-rabbitmq-1
uniconnect-mcp-1
uniconnect-elasticsearch-1
uniconnect-web-1
uniconnect-postgres-1
uniconnect-worker-sync-elastic-1
uniconnect-worker-save-message-1
```

O serviço command não aparece porque
é executado sob demanda.

### 20.4. Portas de dados no host

Teste realizado no PowerShell:

```powershell
foreach ($porta in @(5432, 6379, 9200, 5672)) {
    $resultado = Test-NetConnection `
        -ComputerName 127.0.0.1 `
        -Port $porta `
        -WarningAction SilentlyContinue

    Write-Host "Porta $porta : $($resultado.TcpTestSucceeded)"
}
```

Resultado:

```text
Porta 5432 : False
Porta 6379 : False
Porta 9200 : False
Porta 5672 : False
```

Nenhuma das quatro portas testadas estava
acessível pelo localhost.

### 20.5. Nginx sem acesso ao PostgreSQL

Comando:

```bash
docker compose exec -T nginx sh -c "nc -z -w 3 postgres 5432"
```

Resultado:

```text
nc: bad address 'postgres'
```

Código de saída: 1.

O resultado demonstra que o Nginx não
resolve o hostname postgres na sua rede.

### 20.6. API com acesso ao PostgreSQL

Comando:

```bash
docker compose exec -T web node -e "const s=require('node:net').connect(5432,'postgres',()=>{console.log('PostgreSQL acessivel');s.end()});s.setTimeout(3000,()=>{s.destroy();process.exitCode=1});s.on('error',e=>{console.error(e.message);process.exitCode=1})"
```

Resultado:

```text
PostgreSQL acessivel
```

### 20.7. Workers

Comando:

```bash
docker compose logs --tail=80 worker-sync-elastic
```

Trecho observado:

```text
[JOB] Usuario 8 indexado
[CACHE] Cache de busca invalidado
[WORKER:sync-elastic] Finalizado SyncElasticJob
```

O resultado demonstra a indexação e a
invalidação do cache pelo worker.

### 20.8. WebSocket

Comando:

```bash
docker compose logs --tail=30 websocket
```

Trecho observado:

```text
[LOADER] Event carregado: chat:join
[LOADER] Event carregado: chat:message
[LOADER] Event carregado: chat:typing
[RABBITMQ] Conectado
[RABBITMQ] Exchange fanout configurado
[WEBSOCKET] Executando na porta 3002
[RABBITMQ] SaveMessageJob publicado em save-message
[CHAT] Mensagem publicada no curso 1
```

### 20.9. MCP

Comando:

```bash
docker compose exec -T mcp node utils/testMcp.js
```

Trechos observados:

```text
[MCP] Conexao HTTP estabelecida

Tools disponiveis:
[ 'get_user_profile', 'list_courses', 'search_users' ]

[OK] Argumento invalido rejeitado

[MCP] Todos os testes passaram
```

As três ferramentas retornaram dados
durante o teste.

### 20.10. Seed e idempotência

Comando executado duas vezes:

```bash
docker compose run --rm command node _command.js seed
```

Consulta de validação:

```bash
docker compose exec -T postgres psql -U uniconnect -d uniconnect -c "SELECT 'users' AS entidade, COUNT(*) FROM users UNION ALL SELECT 'addresses', COUNT(*) FROM addresses UNION ALL SELECT 'courses', COUNT(*) FROM courses UNION ALL SELECT 'enrollments', COUNT(*) FROM enrollments UNION ALL SELECT 'messages', COUNT(*) FROM messages;"
```

Resultados:

| Entidade | Primeira execução | Segunda execução |
|---|---:|---:|
| users | 15 | 15 |
| addresses | 13 | 13 |
| courses | 6 | 6 |
| enrollments | 26 | 26 |
| messages | 21 | 21 |

As contagens permaneceram iguais,
demonstrando a idempotência no ambiente testado.

Os valores incluem registros criados
durante os testes anteriores.

### 20.11. Cache Redis

Durante os testes de desenvolvimento,
foram observados:

- MISS na primeira consulta.
- HIT em consultas repetidas.
- Invalidação após alteração de usuários.
- Invalidação após criação, atualização
  e exclusão de cursos.
- Invalidação da busca após indexação.

### 20.12. Validação de instalação limpa

O repositório foi clonado em uma pasta independente,
utilizando um projeto Docker Compose separado:

`uniconnect-teste-final`

Foram utilizados novos volumes, sem reaproveitar
os dados do ambiente original de desenvolvimento.

Comandos executados:

```bash
docker compose up -d --build
docker compose ps -a
docker compose logs --tail=50 web
docker compose build command
docker compose run --rm command node _command.js seed
docker compose exec -T mcp node utils/testMcp.js
```

Resultados:

- 13 containers criados.
- Frontend finalizado com Exited (0).
- Serviços principais em execução.
- Duas migrations executadas automaticamente.
- Seed executado sem erros.
- Três ferramentas MCP executadas com sucesso.
- Argumento MCP inválido rejeitado.

Contagens após o seed:

| Entidade | Esperado | Obtido |
|---|---:|---:|
| users | 12 | 12 |
| addresses | 12 | 12 |
| courses | 5 | 5 |
| enrollments | 24 | 24 |
| messages | 12 | 12 |
| Total | 65 | 65 |

A instalação independente foi validada com sucesso,
sem depender dos dados do ambiente original.

## 21. Segurança

As medidas implementadas incluem:

- Senhas armazenadas com bcrypt.
- Autenticação JWT com cookie HttpOnly.
- Validação de entradas com Zod.
- Proteção das rotas autenticadas.
- Controle contextual de endereços e perfil.
- Verificação de matrícula no chat.
- Validação de tipo e tamanho de imagens.
- Nomes aleatórios para arquivos enviados.
- Exclusão do arquivo .env do Git.
- Isolamento dos serviços de dados.
- Portas MCP e Grafana restritas ao localhost.
- Helmet na API.

## 22. Limitações conhecidas

O projeto foi desenvolvido para fins
acadêmicos e execução local.

- O MCP não possui autenticação própria.
- A indexação no Elasticsearch é assíncrona.
- O controle de presença do chat é local
  à instância WebSocket.
- O gerenciamento de cursos não possui
  diferenciação de papéis administrativos.
- As credenciais padrão são exclusivamente
  para desenvolvimento.
- A publicação de Jobs e a transação do banco
  não constituem uma única operação atômica.
- O frontend utiliza navegação SPA.
- O teste MCP automatizado não representa,
  por si só, uma demonstração de uso por IA.

## 23. Encerrar a aplicação

Para parar os containers:

```bash
docker compose stop
```

Para remover os containers e redes,
preservando os volumes:

```bash
docker compose down
```

ATENÇÃO: o comando abaixo remove também
os volumes e pode excluir os dados:

```bash
docker compose down -v
```

Utilize somente quando desejar apagar
os dados do ambiente.

## 24. Autor

Pedro Alves

RA: 6325073

GitHub: https://github.com/pedrozk123

Projeto acadêmico desenvolvido para
a disciplina de Desenvolvimento Frontend.