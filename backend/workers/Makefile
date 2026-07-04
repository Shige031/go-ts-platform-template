.PHONY: build test lint fmt

build:
	cd .. && go build -o workers/bin/main ./workers/cmd

test:
	cd .. && go test ./workers/...

lint:
	cd .. && go vet ./workers/...

fmt:
	cd .. && gofmt -w workers/
