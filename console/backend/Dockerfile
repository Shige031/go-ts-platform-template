FROM node:24-bookworm-slim AS builder

WORKDIR /app

# pnpm
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

# build (Nest) + prisma client
RUN pnpm run prisma:generate && pnpm run build

FROM node:24-bookworm-slim AS runner

WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/package.json /app/pnpm-lock.yaml ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

# Cloud Run default
ENV PORT=8080
EXPOSE 8080

CMD ["node", "dist/src/main.js"]

