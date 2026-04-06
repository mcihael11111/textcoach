# TextCoach Monorepo

AI-powered conversation coaching. One backend serving multiple frontends.

## Architecture

```
packages/
  shared/              Types, constants, design tokens, env config
  backend/             Express API (TypeScript) — OpenAI + Supabase + Stripe
  chrome-extension/    TextCoach Chrome extension (React + Vite)
  prompt-gpt-extension/  Prompt GPT Chrome extension (React + Vite)
  mobile-app/          Expo/React Native mobile app
```

## Quick Start

### 1. Install dependencies

```bash
pnpm install
```

### 2. Set up environment variables

```bash
cp .env.example packages/backend/.env
# Edit packages/backend/.env with your actual keys
```

You need:
- **OPENAI_API_KEY** — from [platform.openai.com](https://platform.openai.com)
- **SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY** — from your Supabase project settings
- **Stripe keys** (optional for local dev) — from your Stripe dashboard

### 3. Run everything

```bash
pnpm dev
```

This starts:
- Backend at `http://localhost:3000`
- Mobile app via Expo (scan QR with Expo Go)
- Chrome extension in watch mode (load `packages/chrome-extension/dist` in Chrome)

Or run individually:
```bash
pnpm dev:backend      # Just the API
pnpm dev:mobile       # Just the Expo dev server
pnpm dev:extension    # Just the TextCoach extension (watch mode)
pnpm dev:prompt-gpt   # Build the Prompt GPT extension (dev)
```

## Mobile App — Testing on Your Phone

### First time: Create a development build

```bash
cd packages/mobile-app
npx eas build --profile development --platform ios
# or --platform android
```

This creates a custom Expo dev client on your device via TestFlight (iOS) or direct install (Android). Takes ~15 min the first time but only needs to be done once.

### After that: Hot reload on device

```bash
pnpm dev:mobile
# or: cd packages/mobile-app && npm run start:dev-client
```

Scan the QR code — changes appear instantly on your phone.

### Production builds

```bash
cd packages/mobile-app
npm run build:ios          # Production .ipa via EAS
npm run submit:ios         # Submit to App Store / TestFlight
```

## Chrome Extensions

### TextCoach Extension
```bash
pnpm dev:extension         # Watch mode
pnpm build:extension       # Production build
```
Load `packages/chrome-extension/dist` as an unpacked extension in Chrome.

### Prompt GPT Extension
```bash
pnpm dev:prompt-gpt        # Dev build
pnpm build:prompt-gpt      # Production build
```
Load `packages/prompt-gpt-extension/dist` as an unpacked extension in Chrome.

## Building & Testing

```bash
pnpm build                 # Build shared + backend + extension
pnpm test                  # Run all tests
pnpm test:backend          # Backend tests only
pnpm typecheck             # TypeScript check across all packages
```

## Environment Switching

- **Backend**: reads from `.env` file
- **Chrome extensions**: controlled by `VITE_ENV=development|production` at build time
- **Mobile app**: auto-detects via `__DEV__` flag (dev in Expo Go, prod in production builds)

All frontend environment configs are in `packages/shared/src/config/environments.ts`.

## Project Structure

| Package | Purpose |
|---------|---------|
| `@textcoach/shared` | Types, constants, design tokens, API config |
| `@textcoach/backend` | Express API serving both TextCoach and Prompt GPT |
| `@textcoach/chrome-extension` | TextCoach browser extension |
| `@textcoach/prompt-gpt-extension` | Prompt GPT browser extension |
| `@textcoach/mobile-app` | Expo/React Native mobile app |
