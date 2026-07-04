# Console Backend Rules

## Tech Stack

- NestJS + TypeScript

## Conventions

- READMEを読むこと
- pnpmを使用している
- コマンドはpackage.jsonを参照しよう
- DBスキーマ変更はroot/db配下のREADMEを参照すること
- domain配下において、DBを触る際は必ずRepositoryを経由すること。
- domain配下において、他モジュールにexportできるのはServiceのみ
- 一つのRepositoryで触れるテーブルは一つのみ。
- 一つのクエリで2つ以上テーブルを作成、更新してはならない。
- QueryにおいてN+1が発生する時はDataLoaderを使用する
- 変更後はe2eを実行すること
