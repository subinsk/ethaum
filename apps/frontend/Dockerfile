FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY apps/frontend/package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY apps/frontend .

# Build
RUN npm run build

# Start
CMD ["npm", "start"]
