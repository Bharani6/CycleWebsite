# Northstar Portal — Angular Frontend

Standalone Angular 22 + Angular Material 22 client operations dashboard and user management portal.

## Architecture Highlights

- **Standalone by default** — zero NgModules; standalone components, directives, and pipes.
- **Feature-based structure** — `core/`, `shared/`, `layouts/`, and lazy-loaded `features/dashboard/` and `features/users/`.
- **Strict HTTP separation** — `HttpClient` lives exclusively in feature services (`DashboardService`, `UserService`); zero HTTP calls inside components.
- **Environment-driven API** — configured via `src/environments/environment.ts` (`production`) and `src/environments/environment.development.ts` (`development`).
- **Centralized interceptors** — `authInterceptor` attaches Bearer tokens & common headers; `errorInterceptor` normalizes HTTP errors via `ErrorHandlerService` and `MatSnackBar`.
- **Light & Dark themes** — Material 3 theming (`src/styles/_theme.scss`) + CSS custom properties (`src/styles/_tokens.scss`), persisted in `localStorage` and synced with `prefers-color-scheme`.
- **Typed Reactive Forms** — `UserFormDialogComponent` uses typed `FormGroup`, `FormControl`, and `FormArray` with custom validators and duplicate-submit protection.
- **Reactive cleanup** — `takeUntilDestroyed` and Angular Signals throughout; zero `any`, zero nested subscriptions, zero inline styles, zero `setTimeout` UI hacks.

## Commands

```bash
cd frontend
npm start          # Dev server with mock API interceptor enabled
npm run build      # Production build (useMockApi: false)
npm test           # Run Vitest unit tests
```

## Connecting a Real Backend

1. Update `apiUrl` in `src/environments/environment.ts` and `src/environments/environment.development.ts`.
2. Set `useMockApi: false` in `src/environments/environment.development.ts`.
3. Replace the default session in `src/app/core/services/auth.service.ts` with your login flow.
