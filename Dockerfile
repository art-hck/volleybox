FROM node:20-alpine AS build-nest
WORKDIR /usr/src/app
# CI
COPY ./nest/package*.json ./
RUN npm ci
# BUILD
COPY ./nest ./
RUN npm run build


FROM node:20-alpine AS build-ng
WORKDIR /usr/src/app
# CI
COPY ./angular/package*.json ./angular/
RUN cd ./angular && npm ci
# BUILD
COPY --from=build-nest /usr/src/app ./nest
COPY ./angular ./angular
#COPY ./local-server/ssl /usr/src/app/ssl
#ENV NODE_EXTRA_CA_CERTS=/usr/src/app/ssl/cert.crt

RUN cd ./angular && npm run build # Билд приложения делает запросы на бэк (SSG) И при первой сборке ожидаемо будут ошибки и SSG работать не будет, т.к. контейнеры еще не запущены.


FROM nginx:stable AS nginx
COPY ./nginx /etc/nginx/
COPY --from=build-ng /usr/src/app/angular/dist/angular/browser /usr/share/nginx/html


FROM node:20-alpine AS ssr
WORKDIR /usr/src/app
COPY --from=build-ng /usr/src/app/angular/dist/angular ./
CMD ["node", "server/server.mjs"]


FROM node:20-alpine AS nest
WORKDIR /usr/src/app
COPY --from=build-nest /usr/src/app .
CMD ["node", "dist/main.js"]
