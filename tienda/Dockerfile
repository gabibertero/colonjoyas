FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /tienda
RUN chown node:node /tienda
USER node
COPY --chown=node:node package*.json ./
RUN npm ci
COPY --chown=node:node lectura.prisma ./
RUN npm run generate
COPY --chown=node:node . .
EXPOSE 3000
CMD ["node_modules/.bin/next", "dev", "--hostname", "0.0.0.0"]
