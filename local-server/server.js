/**
 * Локальный HTTPS Сервер для SSR и NEST
 *
 */

console.log();
const fs = require('fs');
const {createProxyMiddleware} = require("http-proxy-middleware");
const server = require('express')();
const routes = [{
    path: '/api',
    target: 'http://localhost:3000/api',
}, {
    path: ['/', '!api/**'],
    target: 'http://localhost:4000',
}];

routes.forEach(({path, target}) => server.use(path, createProxyMiddleware({target, changeOrigin: true})))

require("node:https").createServer({
    key: fs.readFileSync('ssl/key.key'),
    cert: fs.readFileSync('ssl/cert.crt')
}, server).listen(443);
