# 1) deps
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# 2) build
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package*.json ./

# configs
COPY vite.config.* ./
COPY tailwind.config.* ./
COPY postcss.config.* ./
COPY tsconfig*.json ./   

# sources
COPY index.html ./
COPY public ./public
COPY src ./src

RUN npm run build

# 3) runner
FROM nginx:alpine AS runner
WORKDIR /usr/share/nginx/html
COPY --from=build /app/dist ./
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
