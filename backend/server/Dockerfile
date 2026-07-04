# syntax=docker/dockerfile:1

ARG GO_VERSION=1.26
FROM --platform=$BUILDPLATFORM golang:${GO_VERSION} AS base
WORKDIR /app

RUN --mount=type=cache,target=/go/pkg/mod/ \
    --mount=type=bind,source=go.mod,target=go.mod \
    --mount=type=bind,source=go.sum,target=go.sum \
    go mod download -x

# development stage
FROM base AS development

RUN go install github.com/air-verse/air@latest

CMD ["air"]

# build stage
FROM base AS build

ARG TARGETARCH

RUN --mount=type=cache,target=/go/pkg/mod/ \
    --mount=type=bind,target=. \
    CGO_ENABLED=0 GOARCH=$TARGETARCH go build -o /bin/server ./server/cmd

# production stage
FROM gcr.io/distroless/static-debian12 AS production

ARG UID=10001
USER ${UID}

COPY --from=build /bin/server /bin/server

EXPOSE 8080

ENTRYPOINT ["/bin/server"]
