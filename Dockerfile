FROM node:26-alpine AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html tsconfig.json vite.config.ts ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM golang:1.27.5-alpine AS backend
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY cmd ./cmd
COPY internal ./internal
RUN CGO_ENABLED=0 go build -trimpath -o /databasecamp ./cmd/databasecamp

FROM alpine:3.25
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=backend /databasecamp ./databasecamp
COPY --from=frontend /app/dist ./dist
COPY content ./content
USER app
EXPOSE 8080
ENTRYPOINT ["./databasecamp"]
