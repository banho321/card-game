# Multi-stage build để tối ưu kích thước image
FROM node:18-alpine AS base

# Cài đặt dependencies cần thiết
RUN apk add --no-cache python3 make g++

# Stage 1: Build frontend
FROM base AS frontend-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Stage 2: Build backend
FROM base AS backend-builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY server/ ./server/

# Stage 3: Production image
FROM node:18-alpine AS production
WORKDIR /app

# Cài đặt dependencies cho production
RUN apk add --no-cache python3 make g++ wget

# Copy package.json và install production dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy built frontend
COPY --from=frontend-builder /app/client/build ./client/build

# Copy backend
COPY --from=backend-builder /app/server ./server

# Tạo thư mục database
RUN mkdir -p database

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/cards', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the application
CMD ["npm", "start"]
