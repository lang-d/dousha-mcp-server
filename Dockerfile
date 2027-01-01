FROM node:20-alpine
WORKDIR /app
COPY package.json index.js cli.js README.md SKILL.md ./
CMD ["node", "index.js"]
