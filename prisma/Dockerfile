FROM node:23

WORKDIR /app

COPY . ./prisma

RUN npm install @prisma/client@^5.8.1 prisma@^5.8.1

CMD ["/bin/sh", "-c", "sleep 5 && npm exec -- prisma migrate dev --name init"]
