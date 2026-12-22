---
sidebar_position: 3
---

# Configuration

This page describes the most common Helm values used to configure an OpenTwinsV2 deployment.

You configure the deployment with Helm values. Keep them in a values file, for example `my-values.yaml`, and pass it to every installation and upgrade:

```bash
helm upgrade --install opentwinsv2 ertis/opentwinsv2 --devel -n opentwinsv2 --timeout 10m -f my-values.yaml
```

You can also set single values with `--set key=value`, but a values file is easier to review and to reuse in upgrades.

The current release, `2.0.0-alpha.1`, is a pre-release, so every `helm` command that selects the chart needs `--devel` or `--version 2.0.0-alpha.1`. See [Install the chart](./install.md#install-the-chart).

:::tip[All settings are in values.yaml]

Every setting of the chart is documented with a comment in **[values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml)**. To get the file for the chart version you install, run:

```bash
helm show values ertis/opentwinsv2 --devel > my-values.yaml
```

Edit the copy and keep only the values that you change. Each section of this page ends with the part of `values.yaml` that it covers.

:::

## Messaging (Kafka provider)

The data pipelines need a Kafka-compatible broker. `global.opentwinsv2.kafka.provider` selects the broker that Dapr, the connections and Kafka UI use:

| Provider | Description | Also set |
|---|---|---|
| `redpanda` (default) | Redpanda, deployed by the chart | Nothing |
| `kafka` | Single-node Apache Kafka, deployed by the chart | `redpanda.enabled: false` |
| `external` | Your own Kafka-compatible broker | `redpanda.enabled: false` and `global.opentwinsv2.kafka.externalBrokers` |

For example, to use an external broker:

```yaml
global:
  opentwinsv2:
    kafka:
      provider: external
      externalBrokers: <host>:<port>,<host>:<port>

redpanda:
  enabled: false
```

The external brokers must be reachable from the cluster without TLS or authentication. They must create topics automatically, or you must create the topics beforehand (see [Architecture](../overview/architecture.md#event-model) for the topic names).

:::warning

Changing the provider does not migrate the stored data. Recreate the connections that existed before the change.

:::

:::info[Redpanda license]

Redpanda Community Edition is licensed under the [Business Source License (BSL)](https://github.com/redpanda-data/redpanda/blob/dev/licenses/bsl.md), which does not allow you to offer Redpanda as a commercial streaming or queuing service to third parties. If its terms do not fit your use case, use the `kafka` or `external` provider.

:::

All settings: `global.opentwinsv2.kafka`, `opentwinsv2.apacheKafka` and `redpanda` in [values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml).

## External databases

The chart deploys TimescaleDB, Redis and Dgraph. You can replace each one with your own service: disable the bundled one and set the host of yours.

```yaml
opentwinsv2:
  externalTimescaledb:
    host: <host>
    port: 5432
    database: postgres
    username: postgres
    existingSecret: <secret-with-the-password>  # Key "password" by default
  externalRedis:
    host: <host>
    port: 6379
    existingSecret: <secret-with-the-password>  # Optional; key "redis-password" by default
    tls: false
  externalDgraph:
    host: <host>   # Dgraph Alpha, without scheme or port
    grpcPort: 9080
    httpPort: 8080

timescaledb:
  enabled: false
redis:
  enabled: false
dgraph:
  enabled: false
```

Each external service must meet these requirements:

- **TimescaleDB:** an existing PostgreSQL database with the `timescaledb` extension enabled. OpenTwinsV2 connects to it with a user and password.
- **Redis:** any Redis server. A user, a password and TLS are optional; set them only if your server uses them.
- **Dgraph:** a Dgraph Alpha reachable without TLS and with access control disabled, because OpenTwinsV2 cannot send Dgraph credentials.

The Secrets must exist in the release namespace. Instead of `existingSecret`, you can set `password`, and the chart creates the Secret; do not commit it.

After each installation and upgrade, the chart creates the OpenTwinsV2 tables in the external TimescaleDB. The user must be able to create tables and the `uuid-ossp` extension. To create the tables yourself, set `opentwinsv2.externalTimescaledb.initSchema` to `false`.

Instead of `externalTimescaledb`, you can set a full connection string in `opentwinsv2.connectionString`. In that case, the chart does not create the tables, and you must create them beforehand.

:::warning

- Switching to an external service does not migrate the stored data.
- Do not share the same database, Redis or Dgraph between releases, because their data would be mixed.

:::

All settings: `opentwinsv2.externalTimescaledb`, `opentwinsv2.externalRedis`, `opentwinsv2.externalDgraph` and `opentwinsv2.connectionString` in [values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml).

## Existing Dapr installation

Dapr is a cluster-wide control plane, and a cluster can run only one. If your cluster already runs Dapr, for example a `dapr` release in the `dapr-system` namespace, disable the bundled Dapr and Dapr dashboard:

```yaml
dapr:
  enabled: false
dapr-dashboard:
  enabled: false
```

Otherwise, the installation fails because the Dapr CRDs already exist:

```text
Error: failed to install CRD crds/subscription.yaml: conflict occurred while applying object /subscriptions.dapr.io ... conflict with "operator"
```

The existing Dapr must be compatible with the version bundled in the chart, Dapr 1.18.4. If it is older, upgrade it instead of installing a second one.

You can install OpenTwinsV2 in several namespaces of the same cluster. Install only one release per namespace, because some resources, such as Redpanda, have fixed names. Only one release can install Dapr; disable it in the others.

All settings: `dapr` and `dapr-dashboard` in [values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml).

## Workload namespaces

Besides its own services, OpenTwinsV2 creates workloads while it runs: the pods of the connections and, with the machine learning services, training jobs, model deployments and inference pipelines.

### Connections

The Orchestration service creates each [connection](../guides/connections/how-connections-work.md) as a pod, with its ConfigMap and Secret, in the release namespace. To keep the connections in another namespace, create it first and set `opentwinsv2.orchestration.connectionNamespace`:

```bash
kubectl create namespace opentwinsv2-connections
```

```yaml
opentwinsv2:
  orchestration:
    connectionNamespace: opentwinsv2-connections
```

The chart creates a Role and a RoleBinding in that namespace, so that the Orchestration service can manage pods, ConfigMaps and Secrets there. The user who installs the chart must be allowed to create Roles in that namespace. Changing the namespace does not move existing connections.

The connection pods use the `jeffail/benthos:latest` image by default. For reproducible deployments, pin a specific tag in `opentwinsv2.orchestration.benthosWorker.image.tag`. Changes to the image apply only to connections created afterwards.

All settings: `opentwinsv2.orchestration` in [values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml).

### Machine learning

The [machine learning services](./optional-components/machine-learning.md) create these workloads:

- kMLOps runs each training as a Kubernetes Job.
- Bentloy builds the image of each model with a Kaniko Job, deploys each served model as a Deployment with its Service, and deletes models with another Job.
- The inference pipelines service runs each pipeline as a CronJob.

By default, they run in the release namespace. To run them in another namespace, shared by the three services, create it first and set `global.opentwinsv2.machineLearning.workloadNamespace`:

```bash
kubectl create namespace opentwinsv2-ml
```

```yaml
global:
  opentwinsv2:
    machineLearning:
      workloadNamespace: opentwinsv2-ml
```

The services themselves (MLflow, MinIO, kMLOps, Bentloy and the inference pipelines service) stay in the release namespace. The workloads reach them through their fully qualified names. With a workload namespace:

- The chart creates the Roles, RoleBindings and the MinIO credentials Secret in that namespace. The user who installs the chart must be allowed to create Roles, RoleBindings and Secrets there.
- The Secrets that you provide yourself, `bentloy.registry.existingSecret` and `global.opentwinsv2.machineLearning.externalMinio.existingSecret`, must also exist in that namespace, with the same name.
- The pipeline workers use the default ServiceAccount of that namespace and no image pull secrets, so their image must be public or pullable by that ServiceAccount.
- If you use an external MLflow, MinIO or Kafka broker instead of the bundled one, it must be reachable from that namespace.

Changing the namespace does not move existing workloads, they stay in the previous namespace until you delete them.

Make sure the namespace of the workloads has enough resources for them. The model Deployments and the pipeline CronJobs are not part of the Helm release, so `helm uninstall` does not remove them. See [Uninstall](./upgrade-and-uninstall.md#uninstall).

All settings: `global.opentwinsv2.machineLearning.workloadNamespace` in [values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml).

## Exposure and ports

By default, only Grafana is exposed outside the cluster, on a node port. Every other component is a `ClusterIP` Service, reachable only from inside the cluster.

| Component | Service | Port | Default type | Key |
|---|---|---|---|---|
| Grafana | `opentwinsv2-grafana` | 80 | `NodePort` | `grafana.service` |
| Orchestration (API entry point) | `opentwinsv2-orchestration` | 80 | `ClusterIP` | `opentwinsv2.orchestration.service` |
| Mosquitto (MQTT) | `opentwinsv2-mosquitto` | 1883 | `ClusterIP` | `mosquitto.service.mosquitto` |
| Kafka UI | `opentwinsv2-kafka-ui` | 80 | `ClusterIP` | `kafka-ui.service` |
| Ratel (Dgraph UI) | `opentwinsv2-dgraph-ratel` | 80 | `ClusterIP` | `dgraph.ratel.service` |
| Dapr dashboard | `dapr-dashboard` | 8080 | `ClusterIP` | `dapr-dashboard.serviceType` |

Each Service accepts the types `ClusterIP`, `NodePort` and `LoadBalancer`. With `NodePort`, Kubernetes assigns a free node port unless you set one. A fixed node port must not be in use by another Service of the cluster.

For example, to receive MQTT data from devices outside the cluster and to call the API directly:

```yaml
mosquitto:
  service:
    mosquitto:
      type: NodePort
      ports:
        mqtt:
          port: 1883
          nodePort: 31883   # Optional; leave it out to let Kubernetes assign one

opentwinsv2:
  orchestration:
    service:
      type: NodePort
      nodePort: ""          # Empty lets Kubernetes assign one
```

To fix the Grafana node port, set `grafana.service.nodePort`.

To open an administration interface temporarily without exposing it, use `kubectl port-forward`:

```bash
kubectl port-forward -n opentwinsv2 svc/opentwinsv2-kafka-ui 8081:80
```

Then open `http://localhost:8081`.

:::warning

The Orchestration API, Mosquitto, Kafka UI, Ratel and the Dapr dashboard have no authentication. Anyone who can reach them has full access. Expose them only on trusted networks.

:::

The chart does not create Ingress resources. To publish a component behind your own Ingress controller, keep its Service as `ClusterIP` and create the Ingress yourself. For the full list of ports, see [Ports, services and default identifiers](../reference/ports-and-services.md).

All settings: the `service` section of each component in [values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml).

## Storage

The databases, the brokers and Grafana store their data in persistent volumes. The default sizes are:

| Component | Size | Key |
|---|---|---|
| Dapr Scheduler (only with the bundled Dapr) | 16 GiB for each of its 3 replicas | `dapr.dapr_scheduler.cluster.storageSize` |
| Dgraph Alpha | 10 GiB | `dgraph.alpha.persistence.size` |
| Dgraph Zero | 2 GiB | `dgraph.zero.persistence.size` |
| Redpanda | 10 GiB | `redpanda.storage.persistentVolume.size` |
| TimescaleDB | 8 GiB | `timescaledb.persistence.size` |
| Redis | 8 GiB | `redis.persistence.size` |
| Apache Kafka (only with the `kafka` provider) | 8 GiB | `opentwinsv2.apacheKafka.persistence.size` |
| Grafana | 1 GiB | `grafana.persistence.size` |
| Mosquitto | 1 GiB | `mosquitto.persistence.data.size` |
| MinIO (machine learning) | 8 GiB | `minio.persistence.size` |
| MLflow (machine learning) | 1 GiB | `mlflow.persistence.size` |

Dgraph Alpha stores the twins, ontologies and shape graphs. Increase its volume if you plan to store large knowledge graphs. Redpanda keeps the events of the data pipelines, and TimescaleDB keeps the time series of every Thing, so size them for your data rate and retention. Redpanda stops accepting new events when its free space falls below 5 GiB, so do not make its volume smaller than 10 GiB.

The Dapr Scheduler stores the actor reminders that the OpenTwinsV2 services use. If its volumes fill up, the Scheduler fails with `database space exceeded` and the reminders stop working, so do not reduce its size much. Upgrades keep the size of the existing Scheduler volumes; to enlarge them, you must recreate the Scheduler.

For example, to give Dgraph, TimescaleDB and Redpanda more space:

```yaml
dgraph:
  alpha:
    persistence:
      size: 50Gi
timescaledb:
  persistence:
    size: 50Gi
redpanda:
  storage:
    persistentVolume:
      size: 20Gi
```

All volumes use the default StorageClass of the cluster. To use another one, set the storage class key of each component. Its name depends on the subchart: for example, `opentwinsv2.apacheKafka.persistence.storageClass` or `grafana.persistence.storageClassName`. Check the documentation of each subchart. Set the sizes before the first installation: most storage classes do not let you shrink a volume, and some cannot grow it.

`helm uninstall` keeps most volumes, so that you do not lose data by accident. The Mosquitto and Apache Kafka volumes are deleted with the release unless you set `mosquitto.persistence.data.retain` or `opentwinsv2.apacheKafka.persistence.retain` to `true`. See [Uninstall](./upgrade-and-uninstall.md#uninstall).

All settings: the `persistence` (or `storage`) section of each component in [values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml) and in the documentation of each subchart.

## Credentials

Change the default credentials before you install OpenTwinsV2:

| Credential | Default | Key |
|---|---|---|
| TimescaleDB `postgres` user | `password` | `timescaledb.auth.postgresPassword` |
| Grafana admin | `admin` / `admin` | `grafana.adminUser`, `grafana.adminPassword` |
| MinIO root user (machine learning) | `admin` / `password` | `minio.auth.rootUser`, `minio.auth.rootPassword` |
| Databases of kMLOps and the inference pipelines | Random password | `opentwinsv2.machineLearningDatabase.password` |

```yaml
timescaledb:
  auth:
    postgresPassword: <your-password>

grafana:
  adminPassword: <grafana-admin-password>

# Only with the machine learning services
minio:
  auth:
    rootPassword: <minio-password>
```

Some passwords are stored when a component starts for the first time, and changing the value later has no effect:

- Changing `timescaledb.auth.postgresPassword` after the first installation does not update the password stored in the database.
- Changing `grafana.adminPassword` after the first start does not update the password stored in the Grafana volume. Change it from Grafana instead. To keep the Grafana password out of your values file, store it in a Secret and set `grafana.admin.existingSecret`.
- MinIO can open its stored data only with the credentials it was created with. Keep the same `minio.auth.rootPassword` in every upgrade, and when you reinstall over a kept volume.

The chart stores the MinIO credentials in the Secret `<release>-minio`, which MinIO, MLflow and kMLOps read. Set them only with `minio.auth.rootUser` and `minio.auth.rootPassword`: the installation fails if you change `minio.auth.existingSecret` or its key names.

Random passwords are generated once and kept across upgrades. Do not commit passwords to version control: keep them in a separate values file or pass them with `--set`.

:::warning

Several components have no authentication by default:

- The OpenTwinsV2 API (Orchestration, Things, Twins and Events services).
- Mosquitto accepts anonymous connections.
- Kafka UI gives full access to anyone who can reach it (`kafka-ui.yamlApplicationConfig.auth.type: disabled`).
- Redis has no password, and the Kafka-compatible broker has no TLS or authentication.
- Dgraph has no access control, and it accepts administrative operations, such as schema changes, from any address (`whitelist: 0.0.0.0/0,::/0` in `dgraph.alpha.configFile`). This is safe only while Dgraph Alpha stays inside the cluster. If you expose it, narrow the list to the pod network of your cluster.

Keep these components inside the cluster, or expose them only on trusted networks. See [Project status](../overview/project-status.md).

:::

All settings: `timescaledb.auth`, `grafana.adminUser`, `grafana.adminPassword`, `grafana.admin`, `minio.auth` and `opentwinsv2.machineLearningDatabase` in [values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml).

## MQTT broker

The chart deploys [Eclipse Mosquitto](https://mosquitto.org/) as the MQTT broker for devices. It listens on port 1883, accepts anonymous connections and keeps its data in a 1 GiB volume. Its Service is `ClusterIP`, so devices outside the cluster cannot reach it until you expose it (see [Exposure and ports](#exposure-and-ports)).

Inside the cluster, the broker address is `opentwinsv2-mosquitto.opentwinsv2.svc.cluster.local:1883`. Use it when you [connect an MQTT broker](../guides/connections/connect-mqtt.md).

To use your own MQTT broker instead, disable Mosquitto and point your connections to your broker:

```yaml
mosquitto:
  enabled: false
```

The connection pods must be able to reach your broker.

All settings: `mosquitto` in [values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml). The Mosquitto subchart is the [bjw-s app-template](https://github.com/bjw-s-labs/helm-charts/tree/main/charts/other/app-template) chart.

## Grafana and the OpenTwinsV2 app

The chart installs Grafana with two plugins: the OpenTwinsV2 app (`ertis-opentwinsv2-app`, version 2.0.0-alpha.1), downloaded from its GitHub release, and the Unity panel (`ertis-unity-panel`, version 1.0.0). Both plugins are unsigned, so the chart allows them in `grafana."grafana.ini".plugins.allow_loading_unsigned_plugins`. The app requires Grafana 12.3 or later.

The chart also configures the app for you. It creates a ConfigMap, `<release>-opentwinsv2-grafana-app`, with a Grafana [provisioning file](https://grafana.com/docs/grafana/latest/administration/provisioning/#plugins) that enables the app and points it to the services of the release:

- The OpenTwinsV2 API is the Orchestration service of the release.
- The kMLOps, Bentloy and inference pipelines URLs are set only when the [machine learning services](./optional-components/machine-learning.md) are installed.

The app appears as a top-level entry of the Grafana navigation menu (`grafana."grafana.ini"."navigation.app_sections"`).

To point the app to other endpoints, for example external services, set the URL values below. If you add plugins or ConfigMap mounts to Grafana, keep the entries of the chart in `grafana.plugins` and `grafana.extraConfigmapMounts`, because Helm replaces lists instead of merging them.

| Key | Default | Description |
|---|---|---|
| `opentwinsv2.grafanaApp.enabled` | `true` | Configure the app automatically. |
| `opentwinsv2.grafanaApp.orgId` | `1` | Grafana organization where the app is configured. |
| `opentwinsv2.grafanaApp.apiUrl` | `""` | Root URL of the OpenTwinsV2 API. Empty uses the Orchestration service of the release. |
| `opentwinsv2.grafanaApp.mlApiUrl` | `""` | Root URL of kMLOps, without `/api`. Empty uses the kMLOps of the release when it is installed. |
| `opentwinsv2.grafanaApp.bentloyApiUrl` | `""` | Root URL of the Bentloy gateway. Empty uses the Bentloy of the release when it is installed. |
| `opentwinsv2.grafanaApp.inferencePipelinesApiUrl` | `""` | Root URL of the inference pipelines API. Empty uses the one of the release when it is installed. |

All settings: `opentwinsv2.grafanaApp` and `grafana` in [values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml).

## Temporary patches

The alpha release includes two temporary patches that work around features that the services do not provide yet. They are enabled by default and **will be removed in the beta release**, so do not build on them.

- **Twins schema initialisation:** a Job that runs after each installation and upgrade. It waits until Dgraph and the Twins service are ready and creates the Dgraph schema of the twins. If you disable it, initialise the schema yourself with `PUT /graphdb/init` on the Twins service.
- **State writer:** a Benthos Deployment that reads the Thing state changes published by the Events service and stores them in TimescaleDB. It uses the same image as the connection pods (`opentwinsv2.orchestration.benthosWorker.image`) and the TimescaleDB credentials of the release. It is not deployed when the release has no TimescaleDB.

| Key | Default | Description |
|---|---|---|
| `opentwinsv2.temporaryPatches.twinsSchemaInit.enabled` | `true` | Run the twins schema initialisation Job. |
| `opentwinsv2.temporaryPatches.twinsSchemaInit.activeDeadlineSeconds` | `600` | Maximum time the Job may run. If it runs longer, the Job fails, and so does the Helm command. |
| `opentwinsv2.temporaryPatches.eventsFastPathBenthos.enabled` | `true` | Deploy the state writer. |
| `opentwinsv2.temporaryPatches.eventsFastPathBenthos.sslMode` | `disable` | SSL mode of the TimescaleDB connection: `disable`, `require`, `verify-ca` or `verify-full`. |

All settings: `opentwinsv2.temporaryPatches` in [values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml).

## Values reference

The complete, commented list of values is in **[values.yaml](https://github.com/ertis-research/helm-charts/blob/main/opentwinsv2/values.yaml)**. Get the file for your chart version with:

```bash
helm show values ertis/opentwinsv2 --devel
```

The following tables list the values specific to OpenTwinsV2. The values of third-party components, such as Grafana, Redpanda, Dgraph, Redis or TimescaleDB, are set under their own key (for example `grafana.*`) and are documented in each subchart. See the versions in [Architecture](../overview/architecture.md#storage-and-infrastructure-dependencies).

### Global and messaging

| Key | Default | Description |
|---|---|---|
| `tags.machineLearning` | `false` | Install the machine learning services. See [Machine learning](./optional-components/machine-learning.md). |
| `global.opentwinsv2.machineLearning.workloadNamespace` | `""` | Namespace of the machine learning workloads. Empty uses the release namespace. See [Machine learning workloads](#machine-learning). |
| `global.opentwinsv2.kafka.provider` | `redpanda` | Kafka-compatible broker: `redpanda`, `kafka` or `external`. |
| `global.opentwinsv2.kafka.externalBrokers` | `""` | Comma-separated `host:port` list, used only with `external`. |
| `opentwinsv2.apacheKafka.image.tag` | `4.4.0` | Apache Kafka version, used only with `kafka`. |
| `opentwinsv2.apacheKafka.persistence.size` | `8Gi` | Volume size of Apache Kafka. |

### External services

| Key | Default | Description |
|---|---|---|
| `opentwinsv2.connectionString` | `""` | Full PostgreSQL connection string. Cannot be combined with `externalTimescaledb.host`. |
| `opentwinsv2.externalTimescaledb.host` | `""` | Host of an external TimescaleDB. Requires `timescaledb.enabled: false`. |
| `opentwinsv2.externalTimescaledb.port` | `5432` | Port of the external TimescaleDB. |
| `opentwinsv2.externalTimescaledb.database` | `postgres` | Database name. |
| `opentwinsv2.externalTimescaledb.username` | `postgres` | Database user. |
| `opentwinsv2.externalTimescaledb.existingSecret` | `""` | Secret with the password (key `password`). |
| `opentwinsv2.externalTimescaledb.initSchema` | `true` | Create the OpenTwinsV2 tables after each installation and upgrade. |
| `opentwinsv2.externalRedis.host` | `""` | Host of an external Redis. Requires `redis.enabled: false`. |
| `opentwinsv2.externalRedis.port` | `6379` | Port of the external Redis. |
| `opentwinsv2.externalRedis.username` | `""` | Redis user. |
| `opentwinsv2.externalRedis.existingSecret` | `""` | Secret with the password (key `redis-password`). |
| `opentwinsv2.externalRedis.tls` | `false` | Connect with TLS. |
| `opentwinsv2.externalDgraph.host` | `""` | Host of an external Dgraph Alpha. Requires `dgraph.enabled: false`. |
| `opentwinsv2.externalDgraph.grpcPort` | `9080` | gRPC port of Dgraph Alpha. |
| `opentwinsv2.externalDgraph.httpPort` | `8080` | HTTP port of Dgraph Alpha. |

### OpenTwinsV2 services

The Things, Twins, Events and Orchestration services share the same settings. Replace `<service>` with `things`, `twins`, `events` or `orchestration`.

| Key | Default | Description |
|---|---|---|
| `opentwinsv2.<service>.replicaCount` | `1` | Number of pods. |
| `opentwinsv2.<service>.image.repository` | OpenTwinsV2 image | Container image of the service. |
| `opentwinsv2.<service>.image.tag` | `""` | Version of the service. Empty uses the chart `appVersion` (`2.0.0-alpha.1`). |
| `opentwinsv2.<service>.service.type` | `ClusterIP` | Kubernetes Service type. |
| `opentwinsv2.<service>.service.nodePort` | `""` | Node port. Empty lets Kubernetes assign one. |
| `opentwinsv2.<service>.dapr.appId` | `""` | Dapr application ID. Empty uses `<release>-<service>-service`. |
| `opentwinsv2.<service>.extraEnv` | `[]` | Additional environment variables, in Kubernetes `env` format. |

### Orchestration and connections

| Key | Default | Description |
|---|---|---|
| `opentwinsv2.orchestration.connectionNamespace` | `""` | Namespace of the connection pods. Empty uses the release namespace. |
| `opentwinsv2.orchestration.kafka.topic` | `opentwinsv2.events` | Topic where connections publish their events. It must match the topic of the Events service. |
| `opentwinsv2.orchestration.benthosWorker.image.repository` | `jeffail/benthos` | Image of the connection pods. |
| `opentwinsv2.orchestration.benthosWorker.image.tag` | `latest` | Tag of the connection image. Pin it for reproducible deployments. |

### Job images

The Jobs that run after each installation and upgrade use public images. Change them to use a private mirror.

| Key | Default | Description |
|---|---|---|
| `opentwinsv2.restartJob.image.repository` | `alpine/k8s` | Image of the Job that restarts the OpenTwinsV2 services. Any image with `kubectl` works. |
| `opentwinsv2.restartJob.image.tag` | `1.38.0` | Tag of the restart Job image. |
| `opentwinsv2.dbInitJob.image.repository` | `postgres` | Image of the Jobs that initialise PostgreSQL. It needs `psql` and `pg_isready`. |
| `opentwinsv2.dbInitJob.image.tag` | `15-alpine` | Tag of the database Job image. |

### Components

| Key | Default | Description |
|---|---|---|
| `grafana.enabled` | `true` | Deploy Grafana with the OpenTwinsV2 app. |
| `mosquitto.enabled` | `true` | Deploy the Mosquitto MQTT broker. |
| `redpanda.enabled` | unset | Set to `false` when the provider is not `redpanda`. Do not set it to `true`. |
| `timescaledb.enabled` | `true` | Deploy TimescaleDB. |
| `redis.enabled` | `true` | Deploy Redis. |
| `dgraph.enabled` | `true` | Deploy Dgraph and Ratel. |
| `dgraph.ratel.enabled` | `true` | Deploy Ratel, the Dgraph web interface. |
| `dapr.enabled` | `true` | Deploy the Dapr control plane. |
| `dapr-dashboard.enabled` | `true` | Deploy the Dapr dashboard. |
| `kafka-ui.enabled` | `true` | Deploy Kafka UI. |

For the values of the machine learning services, see [Optional components](./optional-components/machine-learning.md).
