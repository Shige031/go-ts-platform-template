# ==============================================================================
# Main Terraform Configuration - Production
# ==============================================================================

module "project_services" {
  source  = "../module/project_services"
  project = local.project
}

module "artifact_registry" {
  source        = "../module/artifact_registry"
  location      = local.location
  repository_id = local.artifact_registry_repository_id

  depends_on = [module.project_services]
}

module "cloud_sql" {
  source   = "../module/cloud_sql_postgres"
  location = local.location

  project_id           = local.project
  db_tier              = local.db.tier
  setting_flags        = local.db.setting_flags
  white_list           = local.db.white_list
  is_high_availability = true

  cloud_run_cloud_sql_volume_mount_path = local.cloud_run.cloud_sql_volume_mount_path

  instance_name    = "myapp-master-instance"
  database_name    = "myapp-db"
  app_user_name    = "app_user"
  db_url_secret_id = "myapp-database-url"

  depends_on = [module.project_services]
}

resource "google_secret_manager_secret_iam_member" "terraform_agent_db_url_accessor" {
  secret_id = module.cloud_sql.db_url_secret_manager_secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:terraform-agent-myapp@${local.project}.iam.gserviceaccount.com"
}

module "myapp_frontend_cloud_run" {
  source = "../module/cloud_run_service"

  project  = local.project
  location = local.location

  service_name        = "myapp-frontend"
  service_description = "MyApp Frontend (console path: /myapp)"
  container_image     = "${local.location}-docker.pkg.dev/${local.project}/${module.artifact_registry.repository_id}/myapp-frontend:latest"

  container_port = 8080
  cpu            = "1"
  memory         = "512Mi"
  timeout        = "60s"

  max_instance_request_concurrency = 100
  min_instance_count               = 1
  max_instance_count               = 10
  ingress                          = "INGRESS_TRAFFIC_ALL"

  service_account_id             = "myapp-frontend"
  service_account_display_name   = "myapp frontend service account"
  deployer_service_account_email = "terraform-agent-myapp@${local.project}.iam.gserviceaccount.com"

  depends_on = [module.project_services, module.artifact_registry]
}

module "myapp_backend_cloud_run" {
  source = "../module/cloud_run_service"

  project  = local.project
  location = local.location

  service_name        = "myapp-backend"
  service_description = "MyApp Backend GraphQL (path: /myapp/graphql)"
  container_image     = "${local.location}-docker.pkg.dev/${local.project}/${module.artifact_registry.repository_id}/myapp-backend:latest"

  container_port = 8080
  cpu            = "1"
  memory         = "2Gi"
  timeout        = "60s"

  max_instance_request_concurrency = 80
  min_instance_count               = 1
  max_instance_count               = 10
  ingress                          = "INGRESS_TRAFFIC_ALL"

  secret_env_values = {
    DATABASE_URL = { secret_id = module.cloud_sql.db_url_secret_manager_secret_id }
  }

  env_values = {
    NODE_ENV            = local.env
    FIREBASE_PROJECT_ID = "<GCP_PROJECT_ID>"
    NODE_OPTIONS        = "--max-old-space-size=1536"
  }

  service_account_id             = "myapp-backend"
  service_account_display_name   = "myapp backend service account"
  deployer_service_account_email = "terraform-agent-myapp@${local.project}.iam.gserviceaccount.com"
  service_account_roles = [
    "roles/cloudsql.client",
    "roles/iam.serviceAccountTokenCreator",
    "roles/serviceusage.serviceUsageConsumer",
    # internal-api 呼び出し用
    "roles/run.invoker",
    # Firebase Admin（createSessionCookie / verifySessionCookie）用
    "roles/firebaseauth.admin",
  ]

  cloud_sql_connection_name   = module.cloud_sql.myapp_db_master_instance.connection_name
  cloud_sql_volume_mount_path = local.cloud_run.cloud_sql_volume_mount_path

  depends_on = [module.project_services, module.artifact_registry, module.cloud_sql]
}

# console の URL map（共有LB側）から参照される backend service を作る
module "myapp_frontend_backend_service" {
  source = "../module/compute_backend_service_cloud_run"

  project                = local.project
  location               = local.location
  cloud_run_service_name = module.myapp_frontend_cloud_run.service.name

  neg_name             = "myapp-frontend-neg"
  backend_service_name = local.console_backend_services.myapp_frontend

  depends_on = [module.myapp_frontend_cloud_run]
}

module "myapp_backend_backend_service" {
  source = "../module/compute_backend_service_cloud_run"

  project                = local.project
  location               = local.location
  cloud_run_service_name = module.myapp_backend_cloud_run.service.name

  neg_name             = "myapp-backend-neg"
  backend_service_name = local.console_backend_services.myapp_backend

  depends_on = [module.myapp_backend_cloud_run]
}

module "myapp_server_cloud_run" {
  source = "../module/cloud_run_service"

  project  = local.project
  location = local.location

  service_name        = "myapp-server"
  service_description = "MyApp Server (Go HTTP API)"
  container_image     = "${local.location}-docker.pkg.dev/${local.project}/${module.artifact_registry.repository_id}/myapp-server:latest"

  container_port = 8080
  cpu            = "1"
  memory         = "512Mi"
  timeout        = "60s"

  max_instance_request_concurrency = 50
  min_instance_count               = 2
  max_instance_count               = 10
  ingress                          = "INGRESS_TRAFFIC_ALL"

  secret_env_values = {
    DATABASE_URL = { secret_id = module.cloud_sql.db_url_secret_manager_secret_id }
  }

  env_values = {
    APP_ENV              = local.env
    EXAMPLE_API_BASE_URL = "<EXTERNAL_API_URL>"
  }

  service_account_id             = "myapp-server"
  service_account_display_name   = "myapp server service account"
  deployer_service_account_email = "terraform-agent-myapp@${local.project}.iam.gserviceaccount.com"
  service_account_roles = [
    "roles/cloudsql.client",
    "roles/run.invoker",
  ]

  cloud_sql_connection_name   = module.cloud_sql.myapp_db_master_instance.connection_name
  cloud_sql_volume_mount_path = local.cloud_run.cloud_sql_volume_mount_path

  depends_on = [module.project_services, module.artifact_registry, module.cloud_sql]
}

module "myapp_server_backend_service" {
  source = "../module/compute_backend_service_cloud_run"

  project                = local.project
  location               = local.location
  cloud_run_service_name = module.myapp_server_cloud_run.service.name

  neg_name             = "myapp-server-neg"
  backend_service_name = local.console_backend_services.myapp_server

  depends_on = [module.myapp_server_cloud_run]
}

module "workers" {
  source = "../module/workers"

  location = local.location
  project  = local.project

  worker_image = "${local.location}-docker.pkg.dev/${local.project}/${module.artifact_registry.repository_id}/myapp-workers:latest"

  worker_cloud_run_jobs_envs = {
    APP_ENV              = local.env
    EXAMPLE_API_BASE_URL = "<EXTERNAL_API_URL>"
  }

  worker_cloud_run_jobs_secret_envs = {
    DATABASE_URL = { secret_id = module.cloud_sql.db_url_secret_manager_secret_id }
  }

  cloud_sql_connection_name      = module.cloud_sql.myapp_db_master_instance.connection_name
  cloud_sql_volume_mount_path    = local.cloud_run.cloud_sql_volume_mount_path
  deployer_service_account_email = "terraform-agent-myapp@${local.project}.iam.gserviceaccount.com"
  deletion_protection            = true

  depends_on = [module.project_services, module.artifact_registry, module.cloud_sql]
}
