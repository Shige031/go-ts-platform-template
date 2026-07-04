#!/usr/bin/env bash
set -Ceu

# PostgreSQL の全テーブルを削除するスクリプト
# 使い方: PGHOST=... PGPORT=... PGUSER=... PGPASSWORD=... PGDATABASE=... ./drop-tables.bash
# Docker 経由: DOCKER_CONTAINER=... PGUSER=... PGDATABASE=... ./drop-tables.bash

query="
DO \$\$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE 'DROP TABLE IF EXISTS \"' || r.tablename || '\" CASCADE';
    END LOOP;
    FOR r IN (SELECT typname FROM pg_type WHERE typnamespace = 'public'::regnamespace AND typtype = 'e') LOOP
        EXECUTE 'DROP TYPE IF EXISTS \"' || r.typname || '\" CASCADE';
    END LOOP;
END \$\$;
"

if command -v psql &> /dev/null; then
  psql -c "$query"
else
  container="${DOCKER_CONTAINER:-myapp-db}"
  docker exec -i "${container}" psql -U "${PGUSER}" -d "${PGDATABASE}" -c "$query"
fi
