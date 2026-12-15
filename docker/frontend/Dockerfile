FROM node:22-bookworm-slim AS dependencies

WORKDIR /app

COPY src/frontend/package*.json ./

RUN npm ci


FROM dependencies AS development

COPY src/frontend/ ./

EXPOSE 5173

CMD ["npm", "run", "dev"]


FROM dependencies AS build

COPY src/frontend/ ./

RUN npm run build


FROM node:22-bookworm-slim AS production

WORKDIR /app

COPY --from=build /app/public /app/public

CMD ["sh", "-c", "find /public -mindepth 1 -maxdepth 1 -exec rm -rf {} + && cp -a /app/public/. /public/"]