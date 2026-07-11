#client

FROM node:20-alpine AS client_builder

COPY ./client /app

WORKDIR /app

RUN npm install

RUN npm run build


#server

FROM node:20-alpine

COPY ./server /app

WORKDIR /app

RUN npm install

COPY --from=client_builder /app/dist /app/public

EXPOSE 5000

CMD ["node", "appServer.js"]

