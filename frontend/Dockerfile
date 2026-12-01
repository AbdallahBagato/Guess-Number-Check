FROM node:22.21-alpine3.23
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
RUN npm run
EXPOSE 3000
CMD ["npm", "start"]