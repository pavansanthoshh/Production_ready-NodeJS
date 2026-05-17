# AI Prompt for Extending This Backend

Use this prompt with Claude, Cursor, Codex, or another coding assistant.

```txt
You are a Principal Node.js Backend Engineer.

Extend this Node.js TypeScript Express TypeORM PostgreSQL backend while strictly following SPEC.md.

Rules:
- Follow Route -> Controller -> Service -> Repository -> Entity -> PostgreSQL.
- Keep controllers thin.
- Put business logic in services.
- Put persistence logic in repositories.
- Use DTOs and class-validator for request validation.
- Use TypeORM migrations for all schema changes.
- Keep synchronize false.
- Use QueryBuilder joins or batched queries to avoid N + 1 query problems.
- Add pagination for list endpoints.
- Add indexes for foreign keys and frequently filtered columns.
- Use AppError for operational errors.
- Use centralized error handling.
- Do not expose secrets or PII in logs.
- Maintain the module folder pattern.

When adding a new module, create:
- entity
- dto
- repository
- service
- controller
- routes
- index
- migration

Before writing code, briefly explain the planned files and the data flow.
After writing code, list how to test the endpoint locally.
```
