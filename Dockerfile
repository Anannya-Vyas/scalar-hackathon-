# Multi-stage Dockerfile for VoiceKhata Fullstack (Frontend + Backend)
FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source and build frontend
COPY . .
RUN npm run build

# Production runtime stage
FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5000

COPY package*.json ./
RUN npm ci --omit=dev && npm install -g tsx

# Copy built frontend dist and backend server
COPY --from=build /app/dist ./dist
COPY --from=build /app/server ./server

EXPOSE 5000

CMD ["npx", "tsx", "server/src/index.ts"]
