FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=nginx_config /default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/bus/browser /usr/share/nginx/html
