# ExamPortal

ExamPortal is organized as three npm workspaces: a Vite web app, an Expo mobile
app, and an Express API.

## Requirements

- Node.js 20 or newer
- npm

## Install

```sh
npm install
```

## Run applications

Start one application:

```sh
npm run web
npm run mobile
npm run api
```

The web app is served at `http://localhost:5173`. Expo starts its development
server at port `8081`. The API listens at `http://127.0.0.1:3001` by default.
Run all three with `npm run start:all`.

The API health check is available at `http://127.0.0.1:3001/api/health`.
For API configuration, copy `apps/api/.env.example` to `apps/api/.env`.

## Validate

```sh
npm run build --workspace=@examportal/web
npx tsc -p apps/mobile/tsconfig.json --noEmit
```