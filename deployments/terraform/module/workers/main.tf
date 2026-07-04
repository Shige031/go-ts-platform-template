locals {
  workers_entrypoint = "/workers-bin"
  # Cloud Run Jobs の実行時間の上限。
  worker_cloud_run_jobs_timeout = "1800s"
  # timeout やエラー発生時は次回バッチでリトライされるため、Cloud Run Jobs でのリトライは不要。
  worker_cloud_run_jobs_max_retries = 0

  cloud_run_jobs = {
    publish_scheduled_items = {
      name    = "myapp-publish-scheduled-items"
      command = ["${local.workers_entrypoint}", "publish-scheduled-items"]
    }
  }
}

resource "google_cloud_run_v2_job" "worker" {
  for_each = local.cloud_run_jobs

  name                = each.value.name
  location            = var.location
  deletion_protection = var.deletion_protection

  template {
    template {
      service_account = google_service_account.worker.email

      timeout     = local.worker_cloud_run_jobs_timeout
      max_retries = local.worker_cloud_run_jobs_max_retries

      containers {
        image   = var.worker_image
        command = each.value.command

        resources {
          limits = {
            cpu    = "1"
            memory = "512Mi"
          }
        }

        dynamic "env" {
          for_each = var.worker_cloud_run_jobs_envs
          content {
            name  = env.key
            value = env.value
          }
        }

        dynamic "env" {
          for_each = var.worker_cloud_run_jobs_secret_envs
          content {
            name = env.key
            value_source {
              secret_key_ref {
                secret  = env.value.secret_id
                version = "latest"
              }
            }
          }
        }

        volume_mounts {
          name       = "cloudsql"
          mount_path = var.cloud_sql_volume_mount_path
        }
      }

      volumes {
        name = "cloudsql"
        cloud_sql_instance {
          instances = [
            var.cloud_sql_connection_name,
          ]
        }
      }
    }
  }

  lifecycle {
    ignore_changes = [
      launch_stage,
    ]
  }

  depends_on = [google_project_iam_member.worker]
}

# Cloud Scheduler: 毎時0分にワークフローを起動
resource "google_cloud_scheduler_job" "myapp_worker_workflow_trigger" {
  name             = "myapp-worker-workflow-trigger"
  schedule         = "0 * * * *"
  time_zone        = "Asia/Tokyo"
  attempt_deadline = "300s"

  retry_config {
    retry_count = 3
  }

  http_target {
    http_method = "POST"
    uri         = "https://workflowexecutions.googleapis.com/v1/projects/${var.project}/locations/${var.location}/workflows/${google_workflows_workflow.myapp_worker_pipeline.name}/executions"

    oauth_token {
      service_account_email = google_service_account.invoker.email
    }
  }
}
