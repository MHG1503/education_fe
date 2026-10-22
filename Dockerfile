FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
RUN case "$(uname -m)" in \
      x86_64) npm install --no-save @rolldown/binding-linux-x64-musl@1.0.0-beta.39 lightningcss-linux-x64-musl@1.30.2 @tailwindcss/oxide-linux-x64-musl@4.1.17 ;; \
      aarch64) npm install --no-save @rolldown/binding-linux-arm64-musl@1.0.0-beta.39 lightningcss-linux-arm64-musl@1.30.2 @tailwindcss/oxide-linux-arm64-musl@4.1.17 ;; \
      *) echo "Unsupported build architecture: $(uname -m)" >&2; exit 1 ;; \
    esac
COPY . .
ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
RUN npm run build

FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1
