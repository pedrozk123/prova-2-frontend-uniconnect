FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY src/frontend/package*.json ./

RUN npm ci

COPY src/frontend/ ./

RUN npm run build

FROM node:22-bookworm-slim

WORKDIR /app

COPY --from=build /app/dist /app/dist

CMD ["sh", "-c", "find /public -mindepth 1 -maxdepth 1 -exec rm -rf {} + && cp -a /app/dist/. /public/"]