# Stage 1: Install Dependencies and Prepare the Application 
From node:22-alpine as Builder
WORKDIR /app
COPY package*.json ./
RUN npm ci 
COPY . . 
RUN npm prune --omit=dev

# Stage 2: Create the Production Image and Run the Application
FROM node:22-alpine 
ENV NODE_ENV=production
WORKDIR /app
COPY --from=Builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/src ./src
COPY --from=builder /app/public ./public
USER node 
EXPOSE 3000
CMD ["npm", "start"]