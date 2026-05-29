# Use a current, stable version of Node.js
FROM node:20

# Set the working directory inside the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json first to leverage Docker's caching
COPY package*.json ./

# Copy the prisma schema to the container
COPY prisma ./prisma/

# Install project dependencies
RUN npm install

# Generate the Prisma Client
RUN npx prisma generate

# Copy the rest of your application's source code
COPY . .

# Expose port 3000 to the outside world
EXPOSE 3000

# The command to run your application
CMD [ "sh", "-c", "npx prisma generate && npx ts-node src/index.ts" ]