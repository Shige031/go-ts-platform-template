variable "location" {
  type     = string
  nullable = false
}

variable "project_id" {
  type     = string
  nullable = false
}

variable "db_tier" {
  type     = string
  nullable = false
}

variable "setting_flags" {
  type = list(object({
    name  = string
    value = string
  }))
  nullable = false
}

variable "white_list" {
  type = list(object({
    name = string
    ip   = string
  }))
  nullable = false
}

variable "is_high_availability" {
  description = "Cloud SQL の高可用性設定を有効にするかどうか"
  type        = bool
  nullable    = false
}

variable "cloud_run_cloud_sql_volume_mount_path" {
  description = "Connection URLの生成に必要な、Cloud Run上でCloudSQLがマウントされるパス"
  type        = string
  nullable    = false
}

variable "database_name" {
  description = "PostgreSQL database name"
  type        = string
  nullable    = false
}

variable "app_user_name" {
  description = "PostgreSQL user name for app"
  type        = string
  nullable    = false
}

variable "db_url_secret_id" {
  description = "Secret Manager secret id to store DATABASE_URL"
  type        = string
  nullable    = false
}

variable "instance_name" {
  description = "Cloud SQL instance name"
  type        = string
  nullable    = false
}

