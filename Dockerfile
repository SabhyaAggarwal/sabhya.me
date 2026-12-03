# --- build the static site ---
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS=--max-old-space-size=2048
RUN npm run build

# --- fetch the project sites that used to live on GitHub Pages ---
FROM node:22-alpine AS pages
RUN apk add --no-cache git
WORKDIR /pages
# Depend on the site build so the two Node builds run one after the other
# instead of in parallel (together they ran the builder out of memory).
COPY --from=build /app/package.json /tmp/after-site-build
COPY projects/ ./
ENV NODE_OPTIONS=--max-old-space-size=2048
# Bump to force a fresh fetch of every project without changing code.
ARG PAGES_REV=1
RUN OUT=/pages/out sh fetch-pages.sh

# --- serve it ---
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=pages /pages/out /usr/share/nginx/html
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
