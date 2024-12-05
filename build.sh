#!/usr/bin/bash

docker-compose build
docker-compose stop
docker rmi $(sudo docker images -f "dangling=true" -q)
docker-compose up -d