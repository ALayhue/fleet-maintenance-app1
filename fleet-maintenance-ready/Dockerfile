# Production image
FROM node:20-alpine AS base
WORKDIR /app
COPY package.json ./
RUN npm ci --silent

# Build frontend into backend/public
COPY frontend ./frontend
RUN npm --prefix frontend ci --silent && npm --prefix frontend run build

# Copy backend and start
COPY backend ./backend
EXPOSE 8080
CMD ["npm", "start"]
