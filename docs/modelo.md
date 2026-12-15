# Modelo de Dados — UniConnect

## 1. Visão geral

O UniConnect é uma plataforma acadêmica que permite
gerenciar usuários, endereços, cursos, matrículas e
mensagens em salas de chat.

O banco de dados utilizado é o PostgreSQL, com
Sequelize como ORM e migrations versionadas.

## 2. Diagrama entidade-relacionamento

```mermaid
erDiagram
    USERS ||--o{ ADDRESSES : possui
    USERS ||--o{ ENROLLMENTS : realiza
    COURSES ||--o{ ENROLLMENTS : recebe
    USERS ||--o{ MESSAGES : envia
    COURSES o|--o{ MESSAGES : possui

    USERS {
        integer id PK
        string name
        string email UK
        string passwordHash
        string photo
        datetime createdAt
        datetime updatedAt
    }

    ADDRESSES {
        integer id PK
        integer userId FK
        string street
        string number
        string city
        string state
        string zipCode
        datetime createdAt
        datetime updatedAt
    }

    COURSES {
        integer id PK
        string name
        text description
        datetime createdAt
        datetime updatedAt
    }

    ENROLLMENTS {
        integer id PK
        integer userId FK
        integer courseId FK
        datetime createdAt
        datetime updatedAt
    }

    MESSAGES {
        integer id PK
        integer userId FK
        integer courseId FK
        uuid messageKey UK
        text content
        datetime createdAt
        datetime updatedAt
    }
```

## 3. Entidades

| Entidade | Responsabilidade |
|---|---|
| Users | Cadastro, autenticação e perfil |
| Addresses | Endereços pertencentes aos usuários |
| Courses | Cursos disponíveis na plataforma |
| Enrollments | Associação entre usuários e cursos |
| Messages | Histórico de mensagens dos cursos |

## 4. Relacionamentos

### Usuários e endereços — 1:N

Um usuário pode possuir vários endereços.
Cada endereço pertence a um único usuário.

### Usuários e cursos — N:N

Um usuário pode estar matriculado em vários cursos.
Um curso pode possuir vários usuários matriculados.

A tabela intermediária `enrollments` implementa
esse relacionamento e possui uma restrição de
unicidade para o par `userId` e `courseId`.

### Usuários e mensagens — 1:N

Um usuário pode enviar várias mensagens.

### Cursos e mensagens — 1:N

Um curso possui várias mensagens de chat.
As novas mensagens são vinculadas ao curso.

O campo `courseId` admite valores nulos para
compatibilidade com registros anteriores à migration.

## 5. Upload de imagem

O campo `photo` da entidade `users` armazena
a referência para a imagem do perfil.

Os arquivos são armazenados no volume Docker
`uploads_data`, e sua recuperação ocorre por
um endpoint protegido pela autenticação.

## 6. Segurança e integridade

- Senhas armazenadas com hash bcrypt.
- E-mail único por usuário.
- Matrículas sem duplicação do par usuário/curso.
- Chaves estrangeiras entre entidades.
- Identificador UUID único para novas mensagens.
- Dados sensíveis não são enviados ao Elasticsearch.
- Endereços são acessados pela API contextual.

## 7. Migrations

As migrations estão localizadas em:

`src/backend/database/migrations/`

Execução:

```bash
docker compose run --rm command node _command.js migrate
```

## 8. Dados de demonstração

O comando seed prepara:

- 12 usuários.
- 12 endereços.
- 5 cursos.
- 24 matrículas.
- 12 mensagens.

```bash
docker compose run --rm command node _command.js seed
```

O seed utiliza operações de busca ou criação,
preservando registros existentes.