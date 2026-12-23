FROM node:24-alpine

WORKDIR /app
COPY server.js ./
COPY src/ ./src/
COPY public/ ./public/

USER node
EXPOSE 8080
CMD ["node", "server.js"]
