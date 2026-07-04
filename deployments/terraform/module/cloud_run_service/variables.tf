variable "project" {
  type     = string
  nullable = false
}

variable "location" {
  type     = string
  nullable = false
}

variable "service_name" {
  type     = string
  nullable = false
}

variable "service_description" {
  type     = string
  nullable = false
}

variable "container_image" {
  type     = string
  nullable = false
}

variable "container_port" {
  description = "Container port (Cloud Run uses PORT env, but container must listen on it)"
  type        = number
  nullable    = false
}

variable "cpu" {
  description = "vCPU: 1,2,4,8"
  type        = string
  nullable    = false
}

variable "memory" {
  description = "Memory: 512Mi, 1Gi, ..."
  type        = string
  nullable    = false
}

variable "timeout" {
  type     = string
  nullable = false
}

variable "max_instance_request_concurrency" {
  type     = number
  nullable = false
}

variable "min_instance_count" {
  type     = number
  nullable = false
}

variable "max_instance_count" {
  type     = number
  nullable = false
}

variable "ingress" {
  type     = string
  nullable = false
}

variable "env_values" {
  type    = map(string)
  default = {}
}

variable "secret_env_values" {
  type = map(object({
    secret_id = string
    version   = optional(string, "latest")
  }))
  default = {}
}

variable "service_account_id" {
  type     = string
  nullable = false
}

variable "service_account_display_name" {
  type     = string
  nullable = false
}

variable "service_account_roles" {
  type    = list(string)
  default = []
}

variable "deployer_service_account_email" {
  description = "Terraform apply を実行する（= Cloud Run Service を作成する）Service Account の email。指定すると作成した service account に対して roles/iam.serviceAccountUser を付与する。"
  type        = string
  default     = null
}

variable "invoker_members" {
  type = list(string)
  # console配下のアプリなので、LBから叩ける前提でallUsers許可
  default = ["allUsers"]
}

variable "cloud_sql_connection_name" {
  description = "Cloud SQL instance connection name (e.g. project:region:instance). If null, Cloud SQL is not mounted."
  type        = string
  default     = null
}

variable "cloud_sql_volume_mount_path" {
  description = "Mount path for Cloud SQL unix socket (commonly /cloudsql)"
  type        = string
  default     = "/cloudsql"
}
