# Builds the static PWA and serves it with nginx.
# NOTE: It must be executed with the root of the project as Docker context.
# The pruned workspace under out/klassesachsen-demonstrator/ comes from
# `turbo prune @internal/app-web --docker` (named after the tallyrelease unit id).

# Build arguments
ARG node_version
ARG build_version
ARG build_commit

FROM node:${node_version}-alpine AS builder

ARG build_version
ARG build_commit

RUN apk update && apk add --no-cache libc6-compat

WORKDIR /app

# Copy the pruned workspace files
COPY .gitignore .yarnrc.yml ./
COPY out/klassesachsen-demonstrator/json/ ./
COPY out/klassesachsen-demonstrator/yarn.lock ./

# Install dependencies
# Node.js 25 and later ship without corepack.
RUN npm install --global corepack && yarn install --immutable

# Copy source files
COPY out/klassesachsen-demonstrator/full/ ./

# Set build environment variables
ENV BUILD_VERSION=${build_version}
ENV BUILD_COMMIT=${build_commit}
ENV NODE_ENV=production

# Build the Vite application
RUN yarn turbo build --filter=@internal/app-web

FROM nginxinc/nginx-unprivileged:alpine AS runner

ARG build_version
ARG build_commit

LABEL org.opencontainers.image.version="${build_version}"
LABEL org.opencontainers.image.revision="${build_commit}"

USER root

# Must match the CSP in vite.config.ts. add_header is not inherited by locations that set
# their own headers, so every location includes this file.
RUN cat > /etc/nginx/security-headers.conf <<'EOF'
add_header Content-Security-Policy "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" always;
add_header Strict-Transport-Security "max-age=31536000" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "no-referrer" always;
add_header Permissions-Policy "geolocation=(), microphone=(), camera=(self)" always;
EOF

RUN cat > /etc/nginx/nginx.conf <<'EOF'
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /tmp/nginx.pid;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    types {
        application/manifest+json webmanifest;
    }
    default_type application/octet-stream;

    # No access logs: the demonstrator stores no IP addresses.
    access_log off;
    server_tokens off;

    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;

    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript
               application/json application/javascript application/manifest+json
               image/svg+xml;

    server {
        listen 8080;
        server_name _;
        root /usr/share/nginx/html;
        index index.html;

        include /etc/nginx/security-headers.conf;

        location = /api/healthz {
            default_type text/plain;
            return 200 "healthy\n";
        }

        # Unhashed entry files must be revalidated so updates reach clients.
        location ~ ^/(sw\.js|registerSW\.js|manifest\.webmanifest|index\.html)$ {
            include /etc/nginx/security-headers.conf;
            add_header Cache-Control "no-cache" always;
        }

        location /assets/ {
            include /etc/nginx/security-headers.conf;
            add_header Cache-Control "public, max-age=31536000, immutable" always;
        }

        location / {
            try_files $uri $uri/ /index.html;
        }
    }
}
EOF

COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
RUN chown -R 101:101 /usr/share/nginx/html

USER 101
EXPOSE 8080
STOPSIGNAL SIGQUIT
CMD ["nginx", "-g", "daemon off;"]
