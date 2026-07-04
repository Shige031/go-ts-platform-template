.DEFAULT_GOAL := help

.PHONY: help
help:	## コマンド一覧を表示
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

.PHONY: db-up
db-up:	## DB起動
	docker compose up -d

.PHONY: db-down
db-down:	## DB停止
	docker compose down

.PHONY: db-reset
db-reset:	## DBリセット (データ全削除)
	docker compose down -v && docker compose up -d

.PHONY: db-push
db-push:	## schema.sqlをローカルDBに適用
	@cd db && make db-push

.PHONY: apply-db-schema-to-each-schema
apply-db-schema-to-each-schema:	## DBスキーマを各アプリのスキーマに同期
	@cd console/backend && pnpm run db:pull && pnpm run prisma:generate
	@cd backend && go tool sqlc compile && go tool sqlc generate
