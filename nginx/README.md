### Для получения нового сертификата:

1. Убедиться что nginx корректно работает:
   1. Убедиться что через include ssl*.conf; не загружаются несуществующие сертификаты.
   2. NGINX_LISTEN_SUFFIX не имеет значения "ssl". Можно вообще временно закомментить основной блок server.

2. Убедиться что объявлены переменные окружения CERTBOT_EMAIL и NGINX_SERVER_NAME в файле .env
3. Установить в сервисе certbot команду
   ```certonly --email ${CERTBOT_EMAIL} --agree-tos --no-eff-email --force-renewal --standalone -d ${NGINX_SERVER_NAME}```
4. Выполнить docker-compose up -d --build
5. Убедиться что certbot отработал без ошибок и в папке nginx/letsencrypt/live/* есть необходиме сертификаты
6. Указать их в /nginx/ssl.conf
7. Добавить в NGINX_LISTEN_SUFFIX ssl или обратно раскомментировать основной блок server
8. Установить в сервисе certbot команду ```renew``` 
9. Повторно выполнить docker-compose up -d --build

### Для обновления сертификата:

```docker-compose up -d --build```