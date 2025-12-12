# ============================================================================
# Stage 1: Build Stage
# ============================================================================
FROM node:22-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (including devDependencies for build)
RUN npm ci

# Copy source code
COPY tsconfig.json vite.config.ts ./
COPY frontend ./frontend
COPY index.html ./

# Build application
# ARGで受け取ったビルド時環境変数をENVに設定してビルド実行
ARG VITE_LIFF_ID
ARG VITE_API_URL=http://api:3000

ENV VITE_LIFF_ID=$VITE_LIFF_ID
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# ============================================================================
# Stage 2: Production Stage
# ============================================================================
FROM nginx:1.27-alpine

# Install curl for healthcheck
RUN apk add --no-cache curl

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf
COPY nginx-site.conf /etc/nginx/conf.d/default.conf

# Create non-root user for nginx
RUN addgroup -g 1001 -S nginx-app && \
    adduser -S -D -H -u 1001 -h /var/cache/nginx -s /sbin/nologin -g "nginx app user" -G nginx-app nginx-app

# Copy built application from builder stage
COPY --from=builder --chown=nginx-app:nginx-app /app/dist /usr/share/nginx/html

# Create necessary directories with proper permissions
RUN mkdir -p /var/cache/nginx /var/log/nginx && \
    chown -R nginx-app:nginx-app /var/cache/nginx /var/log/nginx /etc/nginx

# Switch to non-root user
USER nginx-app

# Expose port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:80/index.html || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
