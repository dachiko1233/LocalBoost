# syntax=docker/dockerfile:1

FROM golang:1.27.4-alpine3.24 AS build
WORKDIR /src
COPY . .
# Fetch only the modules the api binary imports (go.mod also lists dev tools like goose CLI and air).
RUN --mount=type=cache,id=s/a7dd81c2-929d-4dad-a40b-f622bd6496c0-gomod,target=/go/pkg/mod \
    --mount=type=cache,id=s/a7dd81c2-929d-4dad-a40b-f622bd6496c0-gobuild,target=/root/.cache/go-build \
    CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

# distroless static, nonroot user (uid 65532), pinned by digest
FROM gcr.io/distroless/static-debian13:nonroot@sha256:aafe993665bf6200db38a02c11a9351e782a84b6a45e7f33b6695638c88e3931
WORKDIR /app
COPY --from=build /out/api /app/api
USER nonroot:nonroot
EXPOSE 8080
ENTRYPOINT ["/app/api"]
CMD ["serve"]
