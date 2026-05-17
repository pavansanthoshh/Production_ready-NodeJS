# How I Would Structure a Production-Ready Node.js API with TypeORM and PostgreSQL

When a Node.js backend starts small, it is easy to place routes, database queries, and business logic into the same file. That works for a demo, but it quickly becomes painful when the system grows. A senior backend structure should make the code easy to understand, easy to test, easy to change, and safe to deploy.

This project is a clean Node.js, TypeScript, Express, TypeORM, and PostgreSQL backend starter designed around production engineering principles.

---

## The problem with a flat Node.js structure

A simple structure like this is common in early projects:

```txt
src/
  server.js
  app.js
  modules/
    user/
      model.js
      controller.js
      service.js
```

This is a good starting point, but a production backend needs more separation:

- Database configuration should not live inside application bootstrapping.
- Controllers should not contain business logic.
- Services should not know HTTP details.
- Database access should be isolated.
- Validation should happen before business logic.
- Errors should be handled consistently.
- Schema changes should be deployed through migrations.

That is why this project uses a layered modular architecture.

---

## The architecture I recommend

```txt
Route -> Controller -> Service -> Repository -> Entity -> PostgreSQL
```

Every domain module follows a consistent structure:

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

Each layer has one job.

### Route

The route maps an HTTP endpoint to a controller method.

```txt
POST /api/v1/users -> UserController.createUser
```

Routes should stay thin. They should not contain business rules.

### Controller

The controller handles request and response logic.

It reads `req.params`, `req.query`, and `req.body`, calls the service, and returns the response.

It should not directly query the database.

### Service

The service contains business logic.

For example:

- Does this user already exist?
- Is this author valid before creating a post?
- Should this operation be allowed?
- Do we need a transaction?

### Repository

The repository is the database access layer.

With TypeORM, this is commonly created using:

```ts
AppDataSource.getRepository(User)
```

Repositories are responsible for persistence, not business rules.

### Entity

The entity maps TypeScript classes to database tables.

For example, `User` maps to the `users` table and `Post` maps to the `posts` table.

---

## Why TypeScript matters here

For backend systems, TypeScript gives three big advantages:

1. Better refactoring safety
2. Cleaner DTO and entity contracts
3. Better developer experience across modules

When your backend grows from five routes to fifty routes, types help prevent accidental payload and database mistakes.

---

## Why TypeORM with migrations

TypeORM is useful because it lets us model database tables as classes while still allowing low-level SQL control when needed.

But there is one important production rule:

```txt
Never use synchronize: true in production.
```

This project uses:

```ts
synchronize: false
```

That means database changes are handled through migrations, which gives teams version control, rollback safety, and predictable deployments.

---

## How this project avoids the N + 1 query problem

A common backend mistake is fetching a list of records first and then making another query for each record.

Bad pattern:

```txt
Fetch 20 posts
Then fetch author for post 1
Then fetch author for post 2
Then fetch author for post 3
...
```

That creates N + 1 queries.

This project uses TypeORM QueryBuilder for the post list:

```ts
postRepository
  .createQueryBuilder("post")
  .leftJoinAndSelect("post.author", "author")
  .getManyAndCount();
```

This fetches posts and authors in a single SQL query, which is much more efficient.

---

## Why validation is a first-class layer

Bad data should not reach the service layer.

This project uses DTO classes and a reusable validation middleware:

```txt
Request Body -> DTO Validation -> Controller -> Service
```

That keeps service methods focused on business logic instead of input cleanup.

---

## Why centralized error handling matters

Every backend should return errors in a consistent format.

Instead of each controller manually formatting errors, this project uses:

```txt
AppError -> errorHandler middleware -> JSON response
```

That gives predictable API responses like:

```json
{
  "success": false,
  "message": "User not found"
}
```

---

## What makes this structure senior-level

The structure is senior-level because it optimizes for long-term maintainability, not just getting the API to work.

It includes:

- Clear module boundaries
- Environment-based config
- TypeORM DataSource setup
- PostgreSQL migration strategy
- DTO validation
- Centralized error handling
- Pagination
- QueryBuilder usage to prevent N + 1 queries
- Dockerized local database
- Clean service and repository separation

---

## Final thought

A good backend architecture is not about adding folders for the sake of folders. It is about creating clear ownership.

When every file has a clear responsibility, the system becomes easier to scale, easier to debug, and easier for new engineers to understand.

This is the kind of structure I would use as a foundation for a serious Node.js backend API.
