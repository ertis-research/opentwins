---
sidebar_position: 1
---

# Machine learning

This page explains how to install the machine learning services, which let you train models with data from your Things, serve them, and run them on a schedule. They are not installed by default.

## Components

| Component | Purpose | Uses |
|---|---|---|
| [MLflow](https://mlflow.org/) | Tracks training experiments and stores the registered models | MinIO |
| [MinIO](https://min.io/) | Object storage for datasets and model artifacts | — |
| kMLOps | Trains [Ludwig](https://ludwig.ai/) models from CSV datasets, as Kubernetes jobs | MinIO, MLflow and PostgreSQL |
| Bentloy | Builds container images of the models registered in MLflow with Kaniko, deploys them and serves predictions | MLflow and a container registry |
| Inference pipelines service | Runs each [inference pipeline](../../guides/inference-pipelines/create-an-inference-pipeline.md) on a schedule: reads the state of Things, calls a model served by Bentloy and publishes the prediction as an event | Bentloy, Things service, Kafka and PostgreSQL |

Install all these services together. The OpenTwinsV2 app enables its machine learning pages only when it knows the addresses of kMLOps, Bentloy and the inference pipelines service; the chart sets them when it installs these services. Until then, **Resources › Models** and **Resources › Inference Pipelines** show the notice **Machine Learning is not configured**.

All the components share the same MLflow and MinIO, and run in the release namespace. The workloads that they create, such as training Jobs, models and pipeline CronJobs, can run in another namespace (see [Workload namespaces](../configuration.md#machine-learning)). kMLOps and the inference pipelines service store their data in the OpenTwinsV2 PostgreSQL server (TimescaleDB), each one in its own database with its own user. For how these components fit in the platform, see [Architecture](../../overview/architecture.md#data-processing-layer).

## Choose a container registry

Bentloy needs a container registry, and the chart does not install one. For each model that you deploy, Bentloy builds a container image, pushes it to the registry and creates a Deployment that pulls it. When you delete a model, Bentloy also deletes its image from the registry.

The registry must meet these requirements:

- It is reachable both from the pods, which push the images, and from the cluster nodes, which pull them.
- It serves HTTPS with a certificate that both Kaniko and the container runtime of the nodes trust. If Kaniko does not trust it, you can set `bentloy.kaniko.skipTlsVerify` to `true` or use the other options in the warning below. The nodes must still trust the certificate, or be configured to accept the registry as insecure.
- It accepts a user and password, or an access token, that does not expire. The account needs permission to push, pull and delete images.
- It has room for the model images and the Kaniko layer cache, which Bentloy stores under `<registry-host>/<path-prefix>/kaniko-cache`.

Recommended options:

- **A registry you already use.** A private project in your organization's registry, or a hosted registry such as GitHub Container Registry or GitLab Container Registry, with an access token. This is the simplest option. Registries that issue short-lived tokens, such as Amazon ECR, need extra tooling to refresh the Secret, so avoid them unless you already have it.
- **[Harbor](https://goharbor.io/)**, if you want to host the registry yourself. Install it with its official Helm chart (`helm repo add harbor https://helm.goharbor.io`, chart `harbor/harbor`), expose it with a trusted certificate, create a project for the models and a robot account with push, pull and delete permission on it. See the [Harbor installation guide](https://goharbor.io/docs/main/install-config/harbor-ha-helm/).
- **[CNCF Distribution](https://distribution.github.io/distribution/)** (the open-source Docker registry), only for test clusters. It is light, but you must enable image deletion and authentication yourself, and without a trusted certificate you must configure every node to accept it as an insecure registry and set `bentloy.kaniko.skipTlsVerify` to `true`.

:::warning

Kaniko, the tool that builds the model images, only trusts the certificate authorities included in its own image. A registry certificate that browsers accept can still be rejected. The model deployment then fails with `Registry push denied`, and the log of the `bentloy-build-*` pod shows `x509: certificate signed by unknown authority`. To solve it, use one of the following options, from the easiest to the hardest:

1. **Skip the verification.** Set `bentloy.kaniko.skipTlsVerify` to `true`. It is a single value, but it is the least secure option: Kaniko then sends the registry credentials without verifying the registry, so use it only on trusted networks.
2. **Use a Kaniko image that trusts your certificate authority.** Build an image from the default Kaniko image that adds the certificate of your certificate authority, push it to a registry that the nodes can pull from, and set `bentloy.kaniko.image` and `bentloy.kaniko.tag` to it.
3. **Change the registry certificate.** Configure the registry to serve a certificate chain that leads to a certificate authority that the Kaniko image trusts. This is the cleanest option, but it requires control over the registry and its certificate.

:::

## Enable machine learning

Set `tags.machineLearning` to `true`, set the MinIO password and give Bentloy the registry.

1. Create a Secret with the registry credentials in the release namespace:

   ```bash
   kubectl create secret docker-registry model-registry -n opentwinsv2 \
     --docker-server=<registry-host> \
     --docker-username=<registry-user> \
     --docker-password=<registry-password>
   ```

2. Add the following settings to your values file:

   ```yaml
   tags:
     machineLearning: true

   minio:
     auth:
       rootPassword: <minio-password> # The default is "password"

   bentloy:
     registry:
       server: <registry-host>        # Host and optional port, without scheme
       namespace: <path-prefix>       # Optional path inside the registry
       existingSecret: model-registry # Secret of type kubernetes.io/dockerconfigjson
   ```

   Instead of `existingSecret`, you can set `bentloy.registry.username` and `bentloy.registry.password`, and the chart creates the Secret. Do not commit the passwords.

   MinIO can open its stored data only with the password it was created with, so keep the same `minio.auth.rootPassword` in every upgrade. See [Credentials](../configuration.md#credentials).

   If you run the workloads in [another namespace](../configuration.md#machine-learning), create the registry Secret in that namespace too.

3. Install or upgrade the release:

   ```bash
   helm upgrade --install opentwinsv2 ertis/opentwinsv2 --devel -n opentwinsv2 --timeout 10m -f my-values.yaml
   ```

## Use an external MLflow or MinIO

To use your own MLflow or MinIO, disable the bundled one and set its address:

```yaml
tags:
  machineLearning: true

mlflow:
  enabled: false
minio:
  enabled: false

global:
  opentwinsv2:
    machineLearning:
      externalMlflow:
        trackingUri: http://<host>:<port>
      externalMinio:
        endpoint: <host>:<port>   # Without scheme
        secure: false             # true for HTTPS
        existingSecret: <secret>  # Keys root-user and root-password
```

Each external service must meet these requirements:

- **MLflow:** a server with artifact uploads enabled (`--serve-artifacts`) and without authentication, because OpenTwinsV2 cannot send MLflow credentials. It keeps its own artifact storage.
- **MinIO or S3-compatible storage:** an account allowed to create buckets. Give its credentials in `existingSecret`, or in `accessKey` and `secretKey`. If you run the workloads in [another namespace](../configuration.md#machine-learning), the `existingSecret` must also exist there.

Switching to an external service does not migrate the stored data.

## Databases of kMLOps and the inference pipelines

By default, the chart creates the databases and users of kMLOps and the inference pipelines service in the OpenTwinsV2 PostgreSQL server, with a random password. With an [external TimescaleDB](../configuration.md#external-databases), the configured user must be able to create databases and users. Otherwise, create them beforehand and set:

```yaml
opentwinsv2:
  machineLearningDatabase:
    create: false
    password: <password-of-both-users>
```

## Limitations

:::warning

- MLflow, kMLOps, Bentloy and the inference pipelines API have no authentication. Do not expose them publicly.
- kMLOps trains on CPU only; GPUs are not supported yet.
- Training pods install Python packages when they start, so they need outbound access to PyPI.
- The release name must not contain `mlflow` or `minio` when the bundled MLflow or MinIO is deployed.
- `opentwinsv2.connectionString` cannot be used with kMLOps or the inference pipelines service. Use `opentwinsv2.externalTimescaledb` instead.
- The chart copies the service addresses and the worker image to each inference pipeline when you create it. After changing them, save the existing pipelines again.

:::

All the settings of these components are in the `tags`, `global.opentwinsv2.machineLearning`, `opentwinsv2.machineLearningDatabase`, `opentwinsv2.inferencePipelines`, `mlflow`, `minio`, `kmlops` and `bentloy` sections of [values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml).

## Verify the services

1. Check that the new pods are running:

   ```bash
   kubectl get pods -n opentwinsv2
   ```

   Look for the `mlflow`, `minio`, `kmlops`, `bentloy` and `inference-pipelines` pods.

2. In the OpenTwinsV2 app, open **Resources › Models** and **Resources › Inference Pipelines**. Both pages load without errors. If they show **Machine Learning is not configured**, the app does not have the addresses of the services: check that `opentwinsv2.grafanaApp.enabled` is `true` and restart the Grafana pod. See [Grafana and the OpenTwinsV2 app](../configuration.md#grafana-and-the-opentwinsv2-app).

3. Optionally, open the services from your computer. The services are reachable only from inside the cluster by default, so use `kubectl port-forward`. After an installation or upgrade, Helm prints these commands with the exact Service names:

   | Service | Command | Local URL |
   |---|---|---|
   | MLflow | `kubectl port-forward -n opentwinsv2 svc/opentwinsv2-mlflow 5000:5000` | `http://localhost:5000` |
   | MinIO console | `kubectl port-forward -n opentwinsv2 svc/opentwinsv2-minio 9090:9090` | `http://localhost:9090` |
   | kMLOps | `kubectl port-forward -n opentwinsv2 svc/<kmlops-service> 8000:8000` | `http://localhost:8000` |
   | Bentloy | `kubectl port-forward -n opentwinsv2 svc/<bentloy-service> 8001:8000` | `http://localhost:8001` |
   | Inference pipelines | `kubectl port-forward -n opentwinsv2 svc/opentwinsv2-inference-pipelines 8002:8000` | `http://localhost:8002` |

   Find the kMLOps and Bentloy Service names with `kubectl get svc -n opentwinsv2`. The MinIO root user is `admin` by default. Read the credentials from the MinIO Secret:

   ```bash
   kubectl get secret opentwinsv2-minio -n opentwinsv2 \
     -o jsonpath='{.data.root-password}' | base64 -d
   ```

To expose these services permanently on node ports, see [Exposure and ports](../configuration.md#exposure-and-ports).

## Next steps

- [Train a model](../../guides/models/train-a-model.md) with data from your Things.
- [Deploy and test a model](../../guides/models/deploy-and-test-a-model.md) with Bentloy.
- [Create an inference pipeline](../../guides/inference-pipelines/create-an-inference-pipeline.md) to run a model on a schedule.
