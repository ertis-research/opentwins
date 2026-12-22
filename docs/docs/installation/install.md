---
sidebar_position: 1
title: Install
---

# Install

This page takes you from an empty Kubernetes cluster to a running OpenTwinsV2 platform.

:::warning

OpenTwinsV2 is under active development and is not ready for production. See [Project status](../overview/project-status.md) for the current limitations.

:::

## Requirements

You need:

- A Kubernetes cluster. Any conformant distribution works, including single-node clusters such as k3s, MicroK8s or minikube.
- [Helm](https://helm.sh/docs/intro/install/) 3 and [kubectl](https://kubernetes.io/docs/tasks/tools/), configured to access the cluster.
- A default StorageClass that can provision persistent volumes dynamically.

<!-- TODO: Confirm the tested Kubernetes versions and the recommended node size. -->

As a starting point, plan for at least **4 CPU cores, 8 GiB of RAM and 100 GiB of disk** for the default installation. The default persistent volumes request about 88 GiB in total:

| Component | Default persistent volume | Notes |
|---|---|---|
| Dapr Scheduler | 3 × 16 GiB | Stores the actor reminders. Only with the bundled Dapr |
| Dgraph | 10 GiB (Alpha) + 2 GiB (Zero) | Stores the twins, ontologies and shape graphs |
| Redpanda | 10 GiB | Reserves 1 CPU core and 2 GiB of memory |
| TimescaleDB | 8 GiB | Thing Descriptions, event subscriptions and time series |
| Redis | 8 GiB | Current state of each Thing |
| Grafana | 1 GiB | Dashboards, data sources and users |
| Mosquitto | 1 GiB | MQTT broker |

These are requested sizes, **not the space that a new installation uses**. How much disk they take depends on the StorageClass of your cluster. Local provisioners, such as the `local-path` provisioner of k3s, do not enforce the size, so each volume takes only the space of its data, which grows as you use the platform. Thin-provisioned storage, such as Longhorn or Ceph RBD, also allocates the space as the data grows, but it may count the requested size when it checks the free capacity. Cloud disks, such as Amazon EBS, Google Persistent Disk or Azure Disk, allocate the full size when the volume is created, and you pay for all of it.

You can change the volume sizes before installing. See [Storage](./configuration.md#storage).

The [machine learning services](./optional-components/machine-learning.md) are not installed by default. They need more resources and a container registry.

## Install

### Prepare the namespace

Create a namespace for OpenTwinsV2:

```bash
kubectl create namespace opentwinsv2
```

### Add the Helm repository

Add the ERTIS Helm repository and update your local chart index:

```bash
helm repo add ertis https://ertis-research.github.io/helm-charts/
helm repo update
```

### Choose the passwords

Some components have insecure default passwords that anyone who knows the chart can find. Grafana is exposed on a node port, so with the default password anyone who can reach the cluster nodes can log in. Choose your own passwords before you install, and set them in the installation command:

| Credential | Default | Key |
|---|---|---|
| TimescaleDB `postgres` user | `password` | `timescaledb.auth.postgresPassword` |
| Grafana `admin` user | `admin` | `grafana.adminPassword` |
| MinIO `admin` user (machine learning only) | `password` | `minio.auth.rootPassword` |

:::warning

Set the passwords in the first installation. Each component stores its password when it starts for the first time, so changing the value in a later upgrade does not change it. See [Credentials](./configuration.md#credentials).

:::

### Install the chart

Choose the command that fits your cluster. All of them install the release `opentwinsv2` in the namespace `opentwinsv2`.

The current release, `2.0.0-alpha.1`, is a pre-release. Helm skips pre-release versions unless you pass `--devel` (the latest pre-release) or `--version <version>` (a specific one), so every command on this page includes `--devel`. After the installation, Helm waits for some Jobs that prepare the databases, so the commands also set `--timeout 10m`.

#### Default installation

Use this command on a cluster that does not run Dapr yet:

```bash
helm upgrade --install opentwinsv2 ertis/opentwinsv2 --devel -n opentwinsv2 --timeout 10m \
  --set timescaledb.auth.postgresPassword=<your-password> \
  --set grafana.adminPassword=<grafana-admin-password>
```

#### Cluster that already runs Dapr

Dapr is a cluster-wide control plane, and a cluster can run only one. If your cluster already has Dapr, for example because another OpenTwinsV2 release installed it, disable the bundled Dapr and Dapr dashboard:

```bash
helm upgrade --install opentwinsv2 ertis/opentwinsv2 --devel -n opentwinsv2 --timeout 10m \
  --set timescaledb.auth.postgresPassword=<your-password> \
  --set grafana.adminPassword=<grafana-admin-password> \
  --set dapr.enabled=false \
  --set dapr-dashboard.enabled=false
```

If you install the bundled Dapr on a cluster that already has it, the installation fails with an error similar to this one:

```text
Error: failed to install CRD crds/subscription.yaml: conflict occurred while applying object /subscriptions.dapr.io ... conflict with "operator"
```

The existing Dapr must be compatible with the version bundled in the chart (Dapr 1.18). See [Existing Dapr installation](./configuration.md#existing-dapr-installation).

#### With machine learning enabled

Use this command to also install MLflow, MinIO, kMLOps, Bentloy and the inference pipelines service. Bentloy needs a container registry where it can push the images of the models. First, create a Secret with the registry credentials in the release namespace:

```bash
kubectl create secret docker-registry model-registry -n opentwinsv2 \
  --docker-server=<registry-host> \
  --docker-username=<registry-user> \
  --docker-password=<registry-password>
```

Then install the chart with the machine learning services:

```bash
helm upgrade --install opentwinsv2 ertis/opentwinsv2 --devel -n opentwinsv2 --timeout 10m \
  --set timescaledb.auth.postgresPassword=<your-password> \
  --set grafana.adminPassword=<grafana-admin-password> \
  --set tags.machineLearning=true \
  --set minio.auth.rootPassword=<minio-password> \
  --set bentloy.registry.server=<registry-host> \
  --set bentloy.registry.existingSecret=model-registry
```

See [Machine learning](./optional-components/machine-learning.md) for how to choose a registry and other options.

#### Using a values file

For repeatable installations and upgrades, keep your settings in a values file instead of `--set` flags. For example, `my-values.yaml`:

```yaml
timescaledb:
  auth:
    postgresPassword: <your-password>

grafana:
  adminPassword: <grafana-admin-password>

# Uncomment if the cluster already runs Dapr
# dapr:
#   enabled: false
# dapr-dashboard:
#   enabled: false

# Uncomment to install the machine learning services
# tags:
#   machineLearning: true
# minio:
#   auth:
#     rootPassword: <minio-password>
# bentloy:
#   registry:
#     server: <registry-host>
#     existingSecret: model-registry
```

Install the chart with it:

```bash
helm upgrade --install opentwinsv2 ertis/opentwinsv2 --devel -n opentwinsv2 --timeout 10m -f my-values.yaml
```

:::tip

You can combine the options: for example, disable Dapr and enable the machine learning services in the same command or values file. See [Configuration](./configuration.md) for all the settings.

:::

### Wait for the pods

Watch the pods until they are all running:

```bash
kubectl get pods -n opentwinsv2 -w
```

The first installation takes several minutes, because the nodes must download the images. After the installation, Helm runs three Jobs, in this order:

1. The first creates the database tables in TimescaleDB.
2. The second restarts the OpenTwinsV2 services so that they load the Dapr configuration.
3. The third waits until Dgraph and the Twins service are ready and creates the Dgraph schema of the twins. This Job is a temporary patch of the alpha release. See [Temporary patches](./configuration.md#temporary-patches).

The `helm` command returns when the three Jobs finish. Some pods may restart a few times while their dependencies start.

## Access the platform

The OpenTwinsV2 user interface is an app inside Grafana. The deployment installs Grafana and the OpenTwinsV2 app, and connects the app to the platform services, so you do not need to configure anything. See [Grafana and the OpenTwinsV2 app](./configuration.md#grafana-and-the-opentwinsv2-app) to change this.

Grafana is exposed on a node port of every cluster node. Find the port:

```bash
kubectl get svc opentwinsv2-grafana -n opentwinsv2
```

The `PORT(S)` column shows the mapping, for example `80:31234/TCP`. Open `http://<node-ip>:<node-port>` in your browser, where `<node-ip>` is the address of any node of the cluster.

Log in with the user `admin` and the password that you set in `grafana.adminPassword`. If you did not set one, the password is `admin`, and Grafana asks you to change it at the first login.

To change the Grafana password after the installation, change it from Grafana. To keep it out of your values file, store it in a Secret and set `grafana.admin.existingSecret`.

The other components are reachable only from inside the cluster by default. To send data from devices outside the cluster to the MQTT broker, or to call the OpenTwinsV2 API directly, expose them as described in [Exposure and ports](./configuration.md#exposure-and-ports). To open an administration interface temporarily, use `kubectl port-forward`.

## Verify the installation

1. Check that every pod is `Running` and every Job is `Completed`:

   ```bash
   kubectl get pods -n opentwinsv2
   ```

2. Open Grafana and select **OpenTwinsV2** in the navigation menu (it is a top-level entry). The **Overview** page of the app shows the summary of the platform.

3. Optionally, check the OpenTwinsV2 API through the Orchestration service, the entry point of the platform:

   ```bash
   kubectl port-forward -n opentwinsv2 svc/opentwinsv2-orchestration 8080:80
   ```

   In another terminal, list the Things. A new installation returns an empty list:

   ```bash
   curl http://localhost:8080/things/things
   ```

If a pod does not start, see [Troubleshooting](../troubleshooting.md).

## What gets installed

The chart deploys the following components in the release namespace:

| Group | Components |
|---|---|
| OpenTwinsV2 services | Orchestration, Things, Twins and Events services, and a Benthos pipeline that writes the Thing state changes to TimescaleDB (a [temporary patch](./configuration.md#temporary-patches)) |
| Databases | TimescaleDB (PostgreSQL), Redis and Dgraph |
| Messaging | Redpanda (Kafka-compatible broker) and Mosquitto (MQTT broker) |
| Runtime | Dapr control plane |
| User interface | Grafana with the OpenTwinsV2 app (`ertis-opentwinsv2-app`, version 2.0.0-alpha.1) and the Unity panel plugin |
| Administration tools | Kafka UI, Ratel (Dgraph UI) and Dapr dashboard |
| Machine learning (optional) | MLflow, MinIO, kMLOps, Bentloy and the inference pipelines service. See [Machine learning](./optional-components/machine-learning.md) |

:::info[Redpanda license]

Redpanda Community Edition is licensed under the [Business Source License (BSL)](https://github.com/redpanda-data/redpanda/blob/dev/licenses/bsl.md). It is free and source-available, but it does not allow you to offer Redpanda as a commercial streaming or queuing service to third parties. Each version becomes Apache 2.0 four years after its release. Each other component keeps its own license; review them before you deploy OpenTwinsV2.

If these terms do not fit your use case, use Apache Kafka or your own Kafka-compatible broker instead. See [Messaging (Kafka provider)](./configuration.md#messaging-kafka-provider).

:::

The Orchestration service creates one pod for each [connection](../guides/connections/how-connections-work.md) that you add later. For the role of each component and the versions included, see [Architecture](../overview/architecture.md#storage-and-infrastructure-dependencies).

## Next steps

- Follow the [Quickstart](../quickstart.mdx) to create your first Thing and send it data.
- Enable the [machine learning services](./optional-components/machine-learning.md).
- Adapt the deployment to your environment with the [configuration](./configuration.md) options.
