locals {
  worker_roles = [
    "roles/cloudsql.client",
    # ワーカーから他の Cloud Run サービス (認証必須の内部 API 等) を呼び出す場合に必要。不要なら削除可
    "roles/run.invoker",
  ]

  invoker_roles = [
    "roles/run.invoker",
    # Workflow が Job の実行ステータスをポーリングするために必要 (run.executions.get)
    "roles/run.viewer",
    "roles/workflows.invoker",
  ]
}

# ワーカー Job 実行用サービスアカウント
resource "google_service_account" "worker" {
  account_id   = "myapp-worker"
  display_name = "MyApp worker 用"
}

resource "google_project_iam_member" "worker" {
  for_each = toset(local.worker_roles)
  project  = var.project
  role     = each.value
  member   = "serviceAccount:${google_service_account.worker.email}"
}

# Secret Manager へのアクセス権
resource "google_secret_manager_secret_iam_member" "worker_secret_access" {
  for_each = var.worker_cloud_run_jobs_secret_envs

  secret_id = each.value.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.worker.email}"
}

# GitHub Actions (deployer SA) から gcloud run jobs update するために必要
resource "google_service_account_iam_member" "deployer_act_as_worker" {
  service_account_id = google_service_account.worker.name
  role               = "roles/iam.serviceAccountUser"
  member             = "serviceAccount:${var.deployer_service_account_email}"
}

# Scheduler -> Workflow、Workflow -> Job 起動用サービスアカウント
resource "google_service_account" "invoker" {
  account_id   = "myapp-worker-invoker"
  display_name = "MyApp worker を実行するためのサービスアカウント"
}

resource "google_project_iam_member" "invoker" {
  for_each = toset(local.invoker_roles)
  project  = var.project
  role     = each.value
  member   = "serviceAccount:${google_service_account.invoker.email}"
}
