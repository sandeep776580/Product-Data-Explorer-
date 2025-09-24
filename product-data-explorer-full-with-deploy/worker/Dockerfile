FROM node:20
WORKDIR /app
COPY package.json tsconfig.json ./
RUN npm ci
COPY . .
RUN npm run build || true
CMD ["node","dist/worker.js"]
