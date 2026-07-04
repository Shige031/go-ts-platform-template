locals {
  port = var.container_port
}

resource "google_service_account" "service_account" {
  account_id   = var.service_account_id
  display_name = var.service_account_display_name
}

resource "google_service_account_iam_member" "deployer_act_as" {
  count = var.deployer_service_account_email == null ? 0 : 1

  service_account_id = google_service_account.service_account.name
  role               = "roles/iam.serviceAccountUser"
  member             = "serviceAccount:${var.deployer_service_account_email}"
}

resource "google_secret_manager_secret_iam_member" "secret_access" {
  for_each = var.secret_env_values

  secret_id = each.value.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.service_account.email}"
}

resource "google_project_iam_member" "service_account_roles" {
  for_each = toset(var.service_account_roles)

  project = var.project
  role    = each.value
  member  = "serviceAccount:${google_service_account.service_account.email}"
}

resource "google_cloud_run_v2_service" "service" {
  name        = var.service_name
  description = var.service_description
  project     = var.project
  location    = var.location

  ingress             = var.ingress
  deletion_protection = true

  template {
    service_account                  = google_service_account.service_account.email
    timeout                          = var.timeout
    max_instance_request_concurrency = var.max_instance_request_concurrency

    scaling {
      min_instance_count = var.min_instance_count
      max_instance_count = var.max_instance_count
    }

    containers {
      image = var.container_image
      ports {
        container_port = local.port
      }

      resources {
        limits = {
          cpu    = var.cpu
          memory = var.memory
        }
        startup_cpu_boost = true
      }

      dynamic "env" {
        for_each = var.env_values
        content {
          name  = env.key
          value = env.value
        }
      }

      dynamic "env" {
        for_each = var.secret_env_values
        content {
          name = env.key
          value_source {
            secret_key_ref {
              secret  = env.value.secret_id
              version = env.value.version
            }
          }
        }
      }

      dynamic "volume_mounts" {
        for_each = var.cloud_sql_connection_name == null ? [] : [1]
        content {
          name       = "cloudsql"
          mount_path = var.cloud_sql_volume_mount_path
        }
      }
    }

    dynamic "volumes" {
      for_each = var.cloud_sql_connection_name == null ? [] : [1]
      content {
        name = "cloudsql"
        cloud_sql_instance {
          instances = [var.cloud_sql_connection_name]
        }
      }
    }
  }

  lifecycle {
    ignore_changes = [
      client,
      client_version,
      # Cloud RunのデプロイはGitHub Actions（gcloud run deploy）側で行うため、
      # ここはTerraformで巻き戻さない（image digest/tagの差分を無視）
      template[0].containers[0].image,
    ]
  }

  traffic {
    type    = "TRAFFIC_TARGET_ALLOCATION_TYPE_LATEST"
    percent = 100
  }
}

resource "google_cloud_run_v2_service_iam_binding" "invoker_binding" {
  project  = var.project
  location = var.location
  name     = google_cloud_run_v2_service.service.name
  role     = "roles/run.invoker"
  members  = var.invoker_members
}

