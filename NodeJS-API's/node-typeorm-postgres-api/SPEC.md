# Backend Engineering Specification and Rules

This file defines the engineering rules for this Node.js TypeScript TypeORM PostgreSQL backend.

Use this file as the source of truth for future development, code reviews, refactoring, and AI-assisted code generation.

---

## 1. Core architecture rule

The application must follow this flow:

```txt
Route -> Controller -> Service -> Repository -> Entity -> PostgreSQL
```

### Responsibility boundaries

| Layer | Responsibility | Not Allowed |
|---|---|---|
| Route | Define URL, method, middleware, controller mapping | Business logic, database queries |
| Controller | Handle HTTP request/response | Database calls, complex business rules |
| Service | Business rules, orchestration, transactions | Express `req`/`res` usage |
| Repository | Database access | Business decision logic |
| Entity | Database table mapping | Request validation, HTTP logic |
| DTO | Input contract and validation | Persistence logic |

---

## 2. Project structure rules

Every domain module must follow this structure:

```txt
modules/{domain}/
  {domain}.entity.ts
  {domain}.dto.ts
  {domain}.repository.ts
  {domain}.service.ts
  {domain}.controller.ts
  {domain}.routes.ts
  index.ts
```

Example:

```txt
modules/user/
  user.entity.ts
  user.dto.ts
  user.repository.ts
  user.service.ts
  user.controller.ts
  user.routes.ts
  index.ts
```

Do not place unrelated domains in the same module.

---

## 3. Naming rules

Use consistent naming.

```txt
Entity:      User
DTO:         CreateUserDto, UpdateUserDto
Service:     UserService
Controller:  UserController
Repository:  userRepository
Routes file: user.routes.ts
Entity file: user.entity.ts
```

Database table names should be plural snake/lowercase names:

```txt
users
posts
orders
payments
```

Entity class names should be singular PascalCase:

```txt
User
Post
Order
Payment
```

---

## 4. TypeScript rules

The project must use TypeScript strict mode.

Required compiler rules:

```json
{
  "strict": true,
  "experimentalDecorators": true,
  "emitDecoratorMetadata": true
}
```

Rules:

1. Do not use `any` unless there is a strong reason.
2. Prefer explicit DTOs over loose request bodies.
3. Service methods must have predictable input and output types.
4. Do not leak ORM entities into places where a response DTO is required for sensitive domains.
5. Keep shared types in `src/common/types`.

---

## 5. Environment configuration rules

All environment variables must be read from `src/config/env.ts`.

Do not call `process.env` directly throughout the application.

Allowed:

```ts
env.db.host
```

Not allowed:

```ts
process.env.DB_HOST
```

Required files:

```txt
.env.example
src/config/env.ts
```

Never commit real `.env` files.

---

## 6. TypeORM rules

### 6.1 DataSource

All TypeORM configuration must live in:

```txt
src/database/data-source.ts
```

### 6.2 Synchronize rule

This must always remain false:

```ts
synchronize: false
```

Never enable `synchronize: true` in production.

### 6.3 Migration rule

Every database schema change must have a migration.

Examples of schema changes that require migrations:

- New table
- New column
- Removed column
- Changed column type
- New index
- New foreign key
- New enum
- Constraint changes

### 6.4 Entity rule

Entities should define:

- Table name
- Primary key
- Columns
- Indexes
- Relationships
- Timestamps

Recommended default primary key:

```ts
@PrimaryGeneratedColumn("uuid")
id!: string;
```

### 6.5 Timestamp rule

Every major table should include:

```ts
@CreateDateColumn()
createdAt!: Date;

@UpdateDateColumn()
updatedAt!: Date;
```

---

## 7. PostgreSQL rules

### 7.1 Indexing

Add indexes for:

- Foreign keys
- Frequently filtered columns
- Frequently sorted columns
- Unique business identifiers such as email

Examples:

```ts
@Index({ unique: true })
@Column()
email!: string;
```

```ts
@Index()
@Column({ type: "uuid" })
authorId!: string;
```

### 7.2 Foreign keys

Foreign keys must be explicit.

Example:

```ts
@ManyToOne(() => User, user => user.posts)
@JoinColumn({ name: "authorId" })
author!: User;
```

### 7.3 Delete behavior

Choose delete behavior intentionally:

```txt
CASCADE     Use when child records should be deleted with parent
RESTRICT    Use when deletion should be blocked
SET NULL    Use when child should survive without parent
```

Never use cascade casually.

---

## 8. Controller rules

Controllers may:

1. Read request parameters
2. Call services
3. Return HTTP responses
4. Pass errors to `next(error)`

Controllers must not:

1. Query the database directly
2. Contain business logic
3. Start transactions directly
4. Format complex domain objects manually

Controller example:

```ts
const result = await userService.getUserById(req.params.id);
return res.status(200).json({ success: true, data: result });
```

---

## 9. Service rules

Services own business logic.

Services may:

1. Validate business rules
2. Coordinate multiple repositories
3. Use transactions
4. Throw `AppError`
5. Handle domain workflows

Services must not:

1. Import Express `Request` or `Response`
2. Return raw HTTP status codes as business objects
3. Know route paths

Service methods should be easy to unit test.

---

## 10. Repository rules

Repositories own persistence access.

Use:

```ts
AppDataSource.getRepository(Entity)
```

Repositories should not decide business policy.

Allowed:

```ts
userRepository.findOne({ where: { email } })
```

Not allowed:

```ts
if user role is admin then approve payment
```

That belongs in the service layer.

---

## 11. DTO and validation rules

Every create and update endpoint must have a DTO.

Example:

```ts
CreateUserDto
UpdateUserDto
```

Rules:

1. Validate request body before controller logic runs.
2. Use `class-validator` decorators.
3. Use whitelist mode to strip unexpected fields.
4. Use `forbidNonWhitelisted` to reject unknown fields.
5. Never trust client input.

---

## 12. Error handling rules

All operational errors should use `AppError`.

Example:

```ts
throw new AppError("User not found", 404);
```

All unknown errors must go through centralized middleware:

```txt
src/common/middlewares/errorHandler.ts
```

API error format:

```json
{
  "success": false,
  "message": "Error message"
}
```

Do not expose stack traces in production responses.

---

## 13. API response rules

Successful responses should follow this format:

```json
{
  "success": true,
  "data": {}
}
```

List responses should include pagination metadata:

```json
{
  "success": true,
  "data": {
    "items": [],
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
```

---

## 14. Pagination rules

Every list endpoint must support pagination.

Query parameters:

```txt
?page=1&limit=20
```

Rules:

1. Default page is 1.
2. Default limit is 20.
3. Maximum limit is 100.
4. Never return unbounded lists.

---

## 15. N + 1 query prevention rules

Never loop through records and run one query per item if the relation can be fetched in bulk.

Bad:

```ts
const posts = await postRepository.find();
for (const post of posts) {
  post.author = await userRepository.findOne({ where: { id: post.authorId } });
}
```

Good:

```ts
const posts = await postRepository
  .createQueryBuilder("post")
  .leftJoinAndSelect("post.author", "author")
  .getMany();
```

Preferred solutions:

1. `leftJoinAndSelect`
2. QueryBuilder joins
3. Batched `IN` queries
4. DataLoader pattern for GraphQL
5. Precomputed counters for expensive aggregates
6. Caching for stable reference data

---

## 16. Transaction rules

Use transactions when multiple writes must succeed or fail together.

Example use cases:

- Create order and payment record
- Create user and default workspace
- Update account balance and ledger entry

Use TypeORM transaction manager:

```ts
await AppDataSource.transaction(async manager => {
  await manager.save(entityA);
  await manager.save(entityB);
});
```

Never partially commit multi-step financial or workflow updates.

---

## 17. Security rules

Required middleware:

```txt
helmet
cors
express.json limit
```

Rules:

1. Never log passwords, tokens, or secrets.
2. Never commit `.env`.
3. Validate every incoming payload.
4. Use parameterized queries or QueryBuilder parameters.
5. Do not concatenate raw SQL with user input.
6. Add authentication and authorization before exposing real production resources.

---

## 18. Logging rules

Use centralized logging through:

```txt
src/config/logger.ts
```

Do not scatter raw `console.log` across business logic.

Log:

- Startup failures
- Database connection issues
- Unexpected errors
- Important workflow state changes

Do not log:

- Passwords
- Access tokens
- Refresh tokens
- Full PII payloads
- Payment information

---

## 19. Testing rules

Recommended test structure:

```txt
tests/
  unit/
  integration/
  e2e/
```

Minimum tests for production modules:

1. Service unit tests
2. Controller integration tests
3. Repository/database tests for complex queries
4. Error path tests
5. Validation tests

---

## 20. Code review checklist

Before approving a PR, verify:

- [ ] New endpoint has DTO validation
- [ ] Controller does not contain business logic
- [ ] Service does not import Express request/response
- [ ] Database change has migration
- [ ] No `synchronize: true`
- [ ] List endpoint has pagination
- [ ] No obvious N + 1 query issue
- [ ] Errors use `AppError` where appropriate
- [ ] No secrets committed
- [ ] Indexes exist for foreign keys and common filters
- [ ] Response format is consistent
- [ ] Logs do not expose sensitive data

---

## 21. AI/code generation rules

When using an AI coding assistant, always instruct it to follow these rules:

1. Maintain the folder structure.
2. Do not put DB queries in controllers.
3. Do not put business logic in repositories.
4. Use DTO validation for all request bodies.
5. Use TypeORM migrations for schema changes.
6. Keep `synchronize: false`.
7. Avoid N + 1 queries.
8. Add pagination for list endpoints.
9. Add indexes for foreign keys and search fields.
10. Use centralized `AppError` and `errorHandler`.
11. Keep environment config inside `config/env.ts`.
12. Use transactions for multi-write workflows.
13. Never expose secrets or PII in logs.
14. Keep naming consistent.
15. Keep modules domain-based.

---

## 22. Production readiness checklist

Before going production:

- [ ] Add authentication
- [ ] Add authorization/RBAC
- [ ] Add request rate limiting
- [ ] Add structured logger such as Pino or Winston
- [ ] Add OpenTelemetry tracing
- [ ] Add health and readiness checks
- [ ] Add database backup strategy
- [ ] Add CI/CD migration step
- [ ] Add integration tests
- [ ] Add Dockerfile
- [ ] Add observability dashboards
- [ ] Add API documentation
- [ ] Add graceful shutdown handling

---

## 23. Final engineering principle

Do not optimize for the first day of development.

Optimize for the hundredth pull request, the tenth engineer joining the codebase, and the production incident that needs to be debugged quickly.
