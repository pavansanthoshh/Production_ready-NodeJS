# Architecture

## Request lifecycle

```txt
Client
  -> Express route
  -> Validation middleware
  -> Controller
  -> Service
  -> Repository
  -> TypeORM Entity
  -> PostgreSQL
```

## Why modules are domain-based

Domain-based modules keep related files together. This makes the codebase easier to scale than technical grouping such as putting all controllers in one folder and all services in another folder.

## Database strategy

- TypeORM DataSource handles connection setup.
- Entities define table mappings.
- Migrations handle schema changes.
- `synchronize` is disabled.

## N + 1 prevention

Use joins or batching when returning data with relationships.

Example:

```ts
postRepository
  .createQueryBuilder("post")
  .leftJoinAndSelect("post.author", "author")
  .getMany();
```
