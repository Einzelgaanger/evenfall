FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/app/package.json apps/app/package.json
COPY apps/site/package.json apps/site/package.json
COPY packages/core/package.json packages/core/package.json

RUN npm ci

COPY . .

RUN npm run build -w site

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0

EXPOSE 3000

CMD ["npm", "run", "start", "-w", "site"]
