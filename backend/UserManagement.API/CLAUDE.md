# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Build
dotnet build

# Run (starts on https://localhost:49713 / http://localhost:49714)
dotnet run

# Clean build artifacts
dotnet clean

# Publish release build
dotnet publish -c Release
```

Swagger UI is available at `/swagger` when running in Development mode.

## Architecture

**Stack:** ASP.NET Core 8.0 Web API (.NET 8 LTS), no database — data is stored in-memory only and does not persist across restarts.

**Layer structure:**
- `Controllers/` — HTTP layer; `UsersController` handles all `/api/users` routes
- `Services/` — Business logic; `IUserService` / `UserService` with `ConcurrentDictionary<Guid, User>` as the backing store
- `Models/` — `User` (domain entity), `CreateUserRequest` / `UpdateUserRequest` (input DTOs with Data Annotations validation)
- `DBRepository` - handle all the database related changes
- `Unit Test` - handle all unit test cases related changes.

**Key design points:**
- `UserService` is registered as a **singleton** — this is intentional since the in-memory dictionary must survive across requests
- The service seeds 3 users on startup (Alice Johnson/Admin, Bob Smith/User, Carol White/Viewer-inactive)
- CORS is configured to allow only `http://localhost:4200` (the companion Angular frontend)
- No authentication is implemented; `AddAuthorization` is wired but no policies are enforced
- Use camel case conventions for code generation.
- Every service layer and datbase layer functions should have exception handling implemented.
- For every new page link in the left side manu should be available.

**No test project exists** in this solution.
