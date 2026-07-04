FROM golang:1.26 AS build

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags="-s -w" -trimpath -o /workers-bin ./workers/cmd

FROM gcr.io/distroless/base-debian12
WORKDIR /
COPY --from=build /workers-bin /workers-bin

USER nonroot:nonroot

ENTRYPOINT ["/workers-bin"]
