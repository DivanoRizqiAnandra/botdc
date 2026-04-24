FROM node:20-slim

# Install dependencies sistem yang dibutuhkan untuk voice & network
RUN apt-get update && apt-get install -y \
    ffmpeg \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Tambahkan env variable untuk memperpanjang timeout network
ENV NODE_OPTIONS="--tls-min-v1.2"

EXPOSE 7860
CMD ["node", "index.js"]