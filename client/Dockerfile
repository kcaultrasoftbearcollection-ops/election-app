FROM node:18 AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
# Workaround shim for missing ajv subpath some toolchains expect
RUN mkdir -p node_modules/ajv/dist/compile || true && printf "module.exports={};" > node_modules/ajv/dist/compile/codegen.js || true
COPY . .
RUN npm run build

FROM node:18-slim
WORKDIR /app
RUN npm install -g serve
COPY --from=build /app/build ./build
EXPOSE 3000
CMD ["serve", "-s", "build", "-l", "3000"]
