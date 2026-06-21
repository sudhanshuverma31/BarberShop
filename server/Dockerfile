FROM node:20-alpine

WORKDIR /app

# Copy root configurations
COPY package*.json ./

# Copy shared and server code
COPY shared/ ./shared/
COPY server/ ./server/

# Install dependencies (both root concurrently and server-specific dependencies)
RUN npm install
RUN npm install --prefix server --legacy-peer-deps
# Build the server code (TypeScript compilation)
RUN npm run build --prefix server

WORKDIR /app/server

EXPOSE 5000

CMD ["npm", "start"]
