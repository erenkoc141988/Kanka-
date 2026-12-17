# Kanka taşıyıcı düğümü (relay) — küçük, sıfır bağımlılıklı Node sunucusu.
# Belgeler için sunucu içinde FileBrowser v2.63.23 (yalnız 127.0.0.1'de dinler,
# /docs köprüsü DOCS_SECRET ile korunur). Image: node:24-alpine (amd64/arm64).
# Çalıştır: docker build -t kanka-peer ./kanka-peer && docker run -p 8080:8080 kanka-peer
FROM node:24-alpine

ENV NODE_ENV=production PORT=8080 DATA_DIR=/data

# FileBrowser: depo 2026-09'da arşivlendi; son sürüm ikili burada sabitlenir.
# (sha256: b14db2bb8033caa3f80205eb6578b2ed0744ebd9e716b790bc4a9703ce909e88)
ADD https://github.com/filebrowser/filebrowser/releases/download/v2.63.23/linux-amd64-filebrowser.tar.gz /tmp/fb.tgz
RUN tar -xzf /tmp/fb.tgz -C /tmp filebrowser && mv /tmp/filebrowser /app/filebrowser \
    && chmod 755 /app/filebrowser && rm -f /tmp/fb.tgz /tmp/CHANGELOG.md /tmp/LICENSE /tmp/README.md

WORKDIR /app
COPY node.mjs ./

# Taşıyıcının kalıcı deposu: /data. Fly'da ayrı bir Volume bağlanır.
# Belgeler: /data/docs/files, FileBrowser veritabanı: /data/docs/filebrowser.db
RUN mkdir -p /data && chown -R node:node /data /app
USER node

EXPOSE 8080
CMD ["node", "node.mjs"]
