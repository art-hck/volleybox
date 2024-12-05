FROM node:22-alpine AS build-nest
WORKDIR /usr/src/app
COPY ./nest/package*.json ./
RUN npm ci # CI NEST
COPY ./nest ./
RUN npm run prisma-generate && npm run build && npm prune --omit=dev # BUILD NEST

FROM node:22-alpine AS build-angular
WORKDIR /usr/src/app
COPY ./angular/package*.json ./angular/
RUN cd ./angular && npm ci # CI ANGULAR
COPY --from=build-nest /usr/src/app ./nest
COPY ./angular ./angular
RUN cd ./angular && npm run build # BUILD ANGULAR Билд приложения делает запросы на бэк (SSG) И при первой сборке ожидаемо будут ошибки и SSG работать не будет, т.к. контейнеры еще не запущены.

# NGINX
FROM nginx:stable-alpine AS nginx
COPY ./nginx /etc/nginx/
COPY --from=build-angular /usr/src/app/angular/dist/angular/browser /usr/share/nginx/html

# SSR
FROM node:22-alpine AS ssr
WORKDIR /usr/src/app
COPY --from=build-angular /usr/src/app/angular/dist/angular ./
CMD ["node", "server/server.mjs"]

# NEST
FROM node:22-alpine AS nest
WORKDIR /usr/src/app
COPY --from=build-nest /usr/src/app .
CMD ["npm", "run", "start:prod"]
