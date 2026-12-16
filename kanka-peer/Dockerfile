# Kanka taşıyıcı düğümü (relay) — küçük, sıfır bağımlılıklı Node sunucusu.
# Çalıştır: docker build -t kanka-peer ./kanka-peer && docker run -p 8080:8080 kanka-peer
FROM node:24-alpine

ENV NODE_ENV=production PORT=8080 DATA_DIR=/data

WORKDIR /app
COPY node.mjs ./

# Taşıyıcının kalıcı deposu: /data. Fly'da ayrı bir Volume bağlanır.
RUN mkdir -p /data && chown -R node:node /data /app
USER node

EXPOSE 8080
CMD ["node", "node.mjs"]
