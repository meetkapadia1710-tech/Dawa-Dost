FROM node:22-alpine AS builder

WORKDIR /app

# Install exact locked dependencies without dev secrets or .env files.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Run strict TypeScript check and build static dist/ at root base `/` for container serving
# while leaving the repository's `/Dawa-Dost/` GitHub Pages configuration untouched.
RUN npm run typecheck && npx vite build --base=/

FROM nginx:1.27-alpine AS runner

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
