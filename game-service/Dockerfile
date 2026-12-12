FROM node:22.21-alpine3.23 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
FROM gcr.io/distroless/nodejs22-debian12
WORKDIR /app
COPY --from=build /app/ /app
EXPOSE 4001
CMD ["server.js"]