variable "location" {
  description = "GCP region"
  type        = string
  nullable    = false
}

variable "project" {
  type     = string
  nullable = false
}

variable "worker_image" {
  description = "worker の Artifact Registry image"
  type        = string
  nullable    = false
}

variable "worker_cloud_run_jobs_envs" {
  description = "worker の Cloud Run Jobs の環境変数"
  type        = map(string)
}

variable "worker_cloud_run_jobs_secret_envs" {
  description = "worker の Cloud Run Jobs の secret 環境変数。対象の secret_id の latest バージョンを設定する"
  type = map(object({
    secret_id = string
  }))
}

variable "cloud_sql_connection_name" {
  description = "Cloud SQL の接続名"
  type        = string
  nullable    = false
}

variable "cloud_sql_volume_mount_path" {
  description = "ソケット通信用の Cloud SQL のマウントパス"
  type        = string
  nullable    = false
}

variable "deployer_service_account_email" {
  description = "Terraform / GitHub Actions でデプロイを実行する Service Account の email"
  type        = string
  nullable    = false
}

variable "deletion_protection" {
  description = "Cloud Run Jobs の削除保護。production では true にする"
  type        = bool
  default     = false
}
