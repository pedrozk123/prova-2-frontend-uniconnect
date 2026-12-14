FROM node:22-bookworm-slim

WORKDIR /app

COPY src/backend/package*.json ./

RUN npm ci

COPY src/backend/ ./

CMD ["node", "_web.js"]