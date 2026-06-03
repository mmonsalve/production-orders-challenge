FROM node:24-alpine

WORKDIR /app

COPY package.json yarn.lock ./
COPY apps/web/package.json apps/web/package.json

RUN yarn install --frozen-lockfile

COPY apps/web apps/web

WORKDIR /app/apps/web

EXPOSE 3001

CMD ["yarn", "dev", "-p", "3001"]