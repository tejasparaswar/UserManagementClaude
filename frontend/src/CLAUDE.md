# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start development server (http://localhost:4200)
npm start

# Production build (output: dist/user-management-app)
npm run build

# Watch mode build
npm run watch

# Direct Angular CLI access
npm run ng -- <command>
```

No test runner is configured in this project.

## Architecture

**Framework:** Angular 17 using the Standalone API — no NgModules anywhere. Components, directives, and pipes declare their own imports directly.

**Backend:** ASP.NET Core 8.0 API. Dev base URL is `http://localhost:5000/api` (configured in `environments/environment.ts`). Production uses `/api`.

### Layer structure

- `core/models/` — Shared TypeScript interfaces: `User`, `CreateUserRequest`, `UpdateUserRequest`, `UserRole`
- `core/services/` — `UserService` (singleton via `providedIn: 'root'`); wraps HttpClient, returns `Observable<T>` for all CRUD operations against `/api/users`
- `features/users/` — Feature area with two routed components: `UserListComponent` and `UserFormComponent`
- `shared/components/` — Reusable presentational components. All components should reside under this directory
- `app.routes.ts` — All routes defined here; no lazy loading
- `core/themes` - All theme related file like CSS, Styles 

### Routing

```
''           → redirect to 'users'
'users'      → UserListComponent
'users/new'  → UserFormComponent (create mode)
'users/:id/edit' → UserFormComponent (edit mode; detects mode via ActivatedRoute)
```

### Key patterns

- **Forms:** Reactive Forms with `FormBuilder`; `UserFormComponent` uses `editId` (null = create, string = edit) to determine POST vs PUT
- **State:** Local component state only — boolean `loading`/`submitting` flags, `error: string`, no global store
- **Styling:** Global SCSS utilities in `styles.scss` (`.btn-*`, `.badge-*`, `.alert-error`); component-scoped SCSS for layout
- **DI:** Prefer `inject()` function over constructor injection (Angular 17 convention)
- **Code style:** camelCase for all TypeScript; SCSS for all styles
- **Exception handling:** Every service method should include error handling

### Environment configuration

`environment.ts` (dev) and `environment.prod.ts` (prod) export an `environment` object with `apiUrl`. Angular CLI swaps these at build time via `fileReplacements` in `angular.json`.
