FROM node:20-alpine AS builder

WORKDIR /app

# Copy root configurations
COPY package*.json ./

# Copy shared and client code
COPY shared/ ./shared/
COPY client/ ./client/

# Install dependencies
RUN npm install
RUN npm install --prefix client

# Build the client code (Vite build)
RUN npm run build --prefix client

# Serve build via Nginx
FROM nginx:alpine

COPY --from=builder /app/client/dist /usr/share/nginx/html
COPY client/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
