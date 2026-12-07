# EventFlow

[![CI](https://github.com/dizodias/eventflow/actions/workflows/ci.yml/badge.svg)](https://github.com/dizodias/eventflow/actions/workflows/ci.yml)

[🇺🇸 Read in English](README.md)

Plataforma full stack de gestão de eventos: administradores cadastram eventos e participantes, usuários se inscrevem nos eventos e a API garante as regras de negócio (lotação, inscrição duplicada, evento que já começou). Vem com a tabela de jogos da Copa do Mundo FIFA 2026 como dados iniciais.

## Regras de negócio

A inscrição passa pelo [`RegistrationService`](backend/src/main/java/com/eventmanagement/service/RegistrationService.java), que recusa:

- evento ou participante inexistente (`404`)
- evento que já começou ou terminou
- o mesmo participante se inscrevendo duas vezes no mesmo evento (também protegido por uma restrição única no banco)
- inscrições quando o evento está lotado

Cada regra tem testes unitários com JUnit 5 + Mockito.

## Stack

- **Backend:** Java 21, Spring Boot 3, Spring Data JPA, Spring Security (JWT), H2 / MySQL
- **Frontend:** React 19, TypeScript, Vite, Zustand, React Hook Form, Zod, i18next

## Preferências do usuário

- **Tema:** claro / escuro (segue o sistema na primeira visita)
- **Idioma:** português (padrão) / inglês

As preferências ficam no `localStorage` e podem ser trocadas pela barra de navegação ou pela tela de login.

## Pré-requisitos

- Java 21+
- Node.js 20+

## Como rodar

Na primeira vez, instale as dependências do frontend e do runner da raiz:

```bash
cd frontend
npm install
cd ..
npm install
```

Depois, na raiz do projeto:

```bash
npm run dev
```

Esse comando mostra o banner, sobe o **backend** em `http://localhost:8080` e o **frontend** em `http://localhost:5173` (o Vite redireciona `/api` para o backend). Os logs aparecem com os prefixos `[backend]` e `[frontend]`. `Ctrl+C` encerra os dois.

Para rodar separado:

```bash
cd backend && ./mvnw spring-boot:run     # Windows: .\mvnw.cmd spring-boot:run
cd frontend && npm run dev
```

## Contas de demonstração

| Login | Senha | Perfil |
|-------|-------|--------|
| admin | admin123 | ADMIN |
| user  | user123  | USER  |

## Endpoints

A lista completa de endpoints está no [README em inglês](README.md#api-endpoints).

## Perfis

- **dev** (padrão): banco H2 em memória com dados iniciais
- **prod**: MySQL. Defina `SPRING_PROFILES_ACTIVE=prod` e configure:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=event_management
DB_USERNAME=root
DB_PASSWORD=root
JWT_SECRET=your-256-bit-secret
CORS_ORIGINS=http://localhost:5173
```

## Testes e CI

```bash
cd backend && ./mvnw test        # JUnit 5 + Mockito
cd frontend && npm run lint && npm run build
```

O GitHub Actions roda os testes do backend e o lint e build do frontend a cada push.
