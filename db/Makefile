LOCAL_DB_USER := app_user
LOCAL_DB_PASSWORD := password
LOCAL_DB_HOST := 127.0.0.1
LOCAL_DB_PORT := 5432
LOCAL_DB_NAME := myapp

LOCAL_DB_SHADOW_PORT := 5433

PSQLDEF_CONNECTION_PARAMS = --user=$(LOCAL_DB_USER) --password=$(LOCAL_DB_PASSWORD) --host=$(LOCAL_DB_HOST) --port=$(LOCAL_DB_PORT) $(LOCAL_DB_NAME)
PSQLDEF_SHADOW_CONNECTION_PARAMS = --user=$(LOCAL_DB_USER) --password=$(LOCAL_DB_PASSWORD) --host=$(LOCAL_DB_HOST) --port=$(LOCAL_DB_SHADOW_PORT) $(LOCAL_DB_NAME)

LOCAL_DB_DSN = "postgres://$(LOCAL_DB_USER):$(LOCAL_DB_PASSWORD)@$(LOCAL_DB_HOST):$(LOCAL_DB_PORT)/$(LOCAL_DB_NAME)?sslmode=disable"
LOCAL_DB_SHADOW_DSN = "postgres://$(LOCAL_DB_USER):$(LOCAL_DB_PASSWORD)@$(LOCAL_DB_HOST):$(LOCAL_DB_SHADOW_PORT)/$(LOCAL_DB_NAME)?sslmode=disable"

export GOOSE_DRIVER := postgres
export GOOSE_MIGRATION_DIR := ./migrations

define goose
	go tool github.com/pressly/goose/v3/cmd/goose
endef

.DEFAULT_GOAL := help

.PHONY: help
help:	## コマンド一覧を表示
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

.PHONY: db-push
db-push:	## schema.sqlの状態になるようにローカルDBを更新
	@psqldef --enable-drop $(PSQLDEF_CONNECTION_PARAMS) < schema.sql

.PHONY: diff
diff:	## schema.sqlとローカルDBの差分を出力
	@psqldef --dry-run $(PSQLDEF_CONNECTION_PARAMS) < schema.sql

.PHONY: migrate-up
migrate-up:	## マイグレーションを適用
	@$(call goose) $(LOCAL_DB_DSN) up

.PHONY: migrate-status
migrate-status:	## マイグレーション状態を確認
	@$(call goose) $(LOCAL_DB_DSN) status

.PHONY: create-migration-from-diff
create-migration-from-diff:	## shadow DBとschema.sqlの差分からマイグレーションを自動生成
	@$(MAKE) drop-shadow-tables
	@$(call goose) $(LOCAL_DB_SHADOW_DSN) up
	@psqldef --dry-run $(PSQLDEF_SHADOW_CONNECTION_PARAMS) < schema.sql | sed -e '/^-- Nothing is modified/d' -e '/^-- dry run/d' | bash scripts/create-migration.bash

.PHONY: drop-tables
drop-tables:	## ローカルDBの全テーブルを削除
	@PGHOST=$(LOCAL_DB_HOST) PGPORT=$(LOCAL_DB_PORT) PGUSER=$(LOCAL_DB_USER) PGPASSWORD=$(LOCAL_DB_PASSWORD) PGDATABASE=$(LOCAL_DB_NAME) DOCKER_CONTAINER=myapp-db bash scripts/drop-tables.bash

.PHONY: drop-shadow-tables
drop-shadow-tables:	## shadow DBの全テーブルを削除
	@PGHOST=$(LOCAL_DB_HOST) PGPORT=$(LOCAL_DB_SHADOW_PORT) PGUSER=$(LOCAL_DB_USER) PGPASSWORD=$(LOCAL_DB_PASSWORD) PGDATABASE=$(LOCAL_DB_NAME) DOCKER_CONTAINER=myapp-db-shadow bash scripts/drop-tables.bash

.PHONY: reset
reset: drop-tables db-push	## ローカルDBをリセット (全テーブル削除 & schema.sql適用)
