# HookStudio - Project Instructions

## 1. Project Overview

You are working on **HookStudio**, a lightweight, modern desktop application for creating, editing, saving, and sending Discord messages through Webhooks.

The application is inspired by Discohook, but it should provide a better desktop experience, local message storage, and an efficient workflow.

The goal is to build a polished, reliable, lightweight application that works on Windows without requiring users to install Python, Rust, Node.js, or any development tools.

## 2. Technology Stack

Use the following technologies:

- **Tauri 2** - Desktop application framework.
- **Rust** - Backend and application logic.
- **React** - Frontend UI.
- **TypeScript** - Frontend language.
- **Vite** - Frontend build tool.
- **Tailwind CSS** - Styling.
- **Lucide React** - Icons.
- **Serde + Serde JSON** - JSON serialization.
- **Reqwest** - HTTP requests to Discord API.
- **Vitest** - Frontend tests.
- **Cargo Test** - Rust tests.
- **GitHub Actions** - CI/CD pipeline.

Do not use:
- Electron.
- Python.
- SQLite or any SQL database.
- An external backend server.
- Unnecessary runtime dependencies.

## 3. Data Storage

HookStudio must use local JSON files.

All user data must be stored in the operating system's application data directory.

Suggested structure:

```text
HookStudio/
├── settings.json
├── messages.json
├── webhooks.json
└── templates.json
```

The application must automatically create missing files.

Requirements:

- Use Serde for serialization.
- Validate JSON before loading it.
- Handle corrupted or missing files gracefully.
- Use atomic writes to prevent data loss.
- Create backups before risky data migrations.
- Implement a data schema version.
- Never store user data inside the application installation directory.
- Keep user data between application updates.

Use the Tauri Path API to resolve application data directories.

Webhook URLs are secrets. Do not store them as plaintext in webhooks.json. Use the operating system's secure credential storage and keep only their identifiers and metadata in JSON.

## 4. Architecture

Keep frontend and backend separate.

Frontend responsibilities:
- Rendering the application.
- Managing UI state.
- Message editing.
- Markdown editor.
- Discord message preview.
- Navigation.
- User interactions.

Rust backend responsibilities:
- Discord API communication.
- Webhook management.
- JSON file management.
- Data validation.
- Secure credential storage.
- Application settings.

Use Tauri commands for communication between frontend and backend.

Avoid unnecessary communication between React and Rust.

Keep components modular and reusable.

## 5. Performance Requirements

Performance is a priority.

- Avoid unnecessary dependencies.
- Avoid heavy UI component libraries.
- Do not embed Chromium.
- Avoid unnecessary background processes.
- Avoid excessive React re-renders.
- Use lazy loading for images.
- Keep application startup fast.
- Do not load all message templates into memory unnecessarily.
- Avoid unnecessary animations.
- Use asynchronous network operations.
- Keep the application responsive during HTTP requests.

The application should remain usable on older and low-end computers.

Measure actual performance instead of making assumptions.

## 6. Design Guidelines

The interface should feel like a professional desktop application.

Design direction:

- Modern dark interface.
- Discord-inspired visual language.
- Clean typography.
- Consistent spacing.
- Subtle borders.
- Rounded corners.
- Smooth but lightweight transitions.
- Clear visual hierarchy.
- Useful empty states.
- Helpful tooltips.
- Keyboard shortcuts.

Avoid generic AI-generated dashboard designs.

The interface must be functional, not just visually attractive.

Every visible button should have a working action or be clearly marked as unfinished.

The application must support different window sizes.

## 7. Development Rules

Before implementing a new feature:

1. Inspect the existing project structure.
2. Understand the current architecture.
3. Identify affected components.
4. Plan the implementation.
5. Implement the smallest complete solution.
6. Run relevant tests.
7. Run formatting and lint checks.
8. Fix all introduced errors.

Do not rewrite working code without a good reason.

Do not create unnecessary abstractions.

Do not duplicate functionality.

Do not silently remove existing features.

Do not install dependencies without explaining why they are needed.

Do not ignore compiler warnings.

Do not claim that something works without testing it.

## 8. CI/CD Pipeline

GitHub Actions must validate the project on every Pull Request and Push to the main development branch.

The pipeline should include:

### Frontend
- Install dependencies.
- TypeScript type checking.
- ESLint.
- Vitest tests.
- Vite production build.

### Rust
- Cargo formatting check.
- Cargo Clippy.
- Cargo tests.

### Desktop Build
- Build the Tauri application for Windows x64.
- Verify that the application can be packaged successfully.

Cache Rust and frontend dependencies to reduce build time.

Do not publish releases on every commit.

Releases should only be created when a version tag is pushed.

## 9. Code Quality

Follow these rules:

- Prefer simple and readable code.
- Use strict TypeScript.
- Avoid `any` unless absolutely necessary.
- Handle errors explicitly.
- Use proper Rust error types.
- Avoid unnecessary cloning in Rust.
- Keep functions small and focused.
- Add comments only when they explain something important.
- Use consistent naming conventions.
- Keep dependencies updated carefully.

## 10. AI Assistant Behavior

Act as a senior software engineer.

Do not rush implementation.

If a technical decision is unclear, explain the available options and recommend one.

When working on a large feature, divide it into smaller tasks.

After every implementation stage, provide:

1. What was implemented.
2. Which files were changed.
3. Which tests were executed.
4. Whether all checks passed.
5. What remains unfinished.

Never fake test results or claim successful builds without executing them.

Prioritize reliability, performance, maintainability, and user experience.