# Copilot Instructions for Hybrid Encryption Service

## Project Overview
This is a NestJS-based hybrid encryption service using TypeScript. The project uses Yarn as the package manager and follows NestJS architectural patterns with a modular structure.

## Architecture & Patterns

### NestJS Module Structure
- **Module-Controller-Service pattern**: Each feature should follow the NestJS convention:
  - `*.module.ts` - Module definition with imports, controllers, and providers
  - `*.controller.ts` - Request handlers with route decorators (`@Get()`, `@Post()`, etc.)
  - `*.service.ts` - Business logic with `@Injectable()` decorator
- **Dependency Injection**: Use constructor injection as seen in `app.controller.ts`:
  ```typescript
  constructor(private readonly appService: AppService) {}
  ```
- Root module is `AppModule` in `src/app.module.ts`, bootstrap in `src/main.ts`

### TypeScript Configuration
- **Module system**: `nodenext` with package.json exports resolution enabled
- **Target**: ES2023 with strict null checks
- **Decorators**: `experimentalDecorators` and `emitDecoratorMetadata` are enabled (required for NestJS)
- Compiler outputs to `./dist` directory

## Development Workflow

### Running the Application
```bash
# Development with hot-reload
yarn start:dev

# Debug mode with inspector
yarn start:debug

# Production mode
yarn build && yarn start:prod
```

### Testing Strategy
- **Unit tests**: Co-located `*.spec.ts` files using Jest (see `app.controller.spec.ts`)
  - Use `Test.createTestingModule()` to create isolated test modules
  - Mock dependencies in the providers array
  - Run with: `yarn test` or `yarn test:watch`
- **E2E tests**: Located in `test/*.e2e-spec.ts` using supertest
  - Create full application instance with `moduleFixture.createNestApplication()`
  - Run with: `yarn test:e2e`
- Coverage reports: `yarn test:cov` generates coverage in `./coverage`

### Code Quality
- **ESLint**: Flat config format (`eslint.config.mjs`) with TypeScript ESLint and Prettier
  - Type-checked rules enabled via `recommendedTypeChecked`
  - `@typescript-eslint/no-explicit-any` is disabled
  - Run: `yarn lint` (auto-fixes enabled)
- **Prettier**: Integrated with ESLint, `endOfLine: "auto"` for cross-platform
  - Format: `yarn format`

## Project-Specific Conventions

### File Organization
- Source code: `src/` directory
- E2E tests: `test/` directory (separate from unit tests)
- Build output: `dist/` (auto-cleaned on build via `deleteOutDir: true`)

### Port Configuration
- Default port: 3000 (configurable via `process.env.PORT` in `main.ts`)

### Import Style
- Use `import` statements (CommonJS compatibility via `esModuleInterop`)
- Import NestJS decorators from `@nestjs/common` or specific packages

## Key Commands Reference
```bash
yarn install              # Install dependencies
yarn start:dev           # Development mode (most common)
yarn build               # Compile TypeScript
yarn test                # Run unit tests
yarn test:e2e            # Run E2E tests
yarn lint                # Lint and auto-fix
yarn format              # Format code with Prettier
```

## Notes
- NestJS CLI available via `@nestjs/cli` for generating modules, controllers, services
- Jest configuration in `package.json` with `ts-jest` transformer
