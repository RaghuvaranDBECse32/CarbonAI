# Stage 1: Build the client site and bundle the server entrypoint
FROM node:20-alpine AS builder
WORKDIR /app

# Copy package descriptors and locks
COPY package*.json ./

# Install all dependencies (including devDependencies needed for build)
RUN npm ci

# Copy the rest of application code
COPY . .

# Build Vite client assets and bundle Express backend via esbuild
RUN npm run build

# Stage 2: Production runtime image
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080
ENV NEXT_PUBLIC_SITE_URL=https://carbon-ai-nu.vercel.app

# Copy package descriptors to establish production module tree
COPY package*.json ./

# Install only production dependencies to maintain a slim, secure image size
RUN npm ci --omit=dev

# Copy compiled frontend assets & backend built bundle from builder
COPY --from=builder /app/dist ./dist

# Expose internal Express port
EXPOSE 8080

# Start production server
CMD ["npm", "start"]
