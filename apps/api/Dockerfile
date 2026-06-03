FROM node:24-alpine

WORKDIR /app

COPY package.json yarn.lock ./
COPY apps/api/package.json apps/api/package.json
COPY packages packages

RUN yarn install --frozen-lockfile

COPY apps/api apps/api

WORKDIR /app/apps/api

EXPOSE 3000

CMD ["yarn", "start:dev"]