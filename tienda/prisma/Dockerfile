FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /migraciones
RUN chown node:node /migraciones
USER node
ENV CHECKPOINT_DISABLE=1 PRISMA_HIDE_UPDATE_MESSAGE=1
COPY --chown=node:node package*.json ./
RUN npm ci && node_modules/.bin/prisma version
COPY --chown=node:node . .
ENTRYPOINT ["sh", "ejecutar.sh"]
