---
sidebar_position: 4
---

# Upgrade and uninstall

This page explains how to upgrade an existing OpenTwinsV2 deployment and how to remove it from your cluster.

## Upgrade

1. Update your local chart index and check the available chart versions:

   ```bash
   helm repo update
   helm search repo ertis/opentwinsv2 --versions --devel
   ```

2. Check the chart version that is installed now:

   ```bash
   helm list -n opentwinsv2
   ```

3. Upgrade the release with the same values file that you used to install it:

   ```bash
   helm upgrade opentwinsv2 ertis/opentwinsv2 --devel -n opentwinsv2 --timeout 10m -f my-values.yaml
   ```

   `--devel` selects the latest version, including pre-releases such as `2.0.0-alpha.1`. To install a specific chart version, use `--version <chart-version>` instead, for example `--version 2.0.0-alpha.1`.

:::warning

Always pass your values file, or the same `--set` flags, to `helm upgrade`. Values that you leave out return to their defaults: for example, Dapr is installed again, or the machine learning services are removed.

:::

After the upgrade, Helm runs the same Jobs as in the installation: they create any missing database tables, restart the OpenTwinsV2 services and initialise the twins schema in Dgraph. Watch the pods until they are running again:

```bash
kubectl get pods -n opentwinsv2 -w
```

Keep in mind the following when you change values in an upgrade:

- Changing `timescaledb.auth.postgresPassword` does not change the password stored in the existing database.
- Changing `grafana.adminPassword` does not change the password stored in the Grafana volume. Change it from Grafana instead.
- Keep the same `minio.auth.rootPassword`. MinIO can open its stored data only with the credentials it was created with.
- Changing `dapr.dapr_scheduler.cluster.storageSize` does not resize the existing Dapr Scheduler volumes.
- Changing `global.opentwinsv2.machineLearning.workloadNamespace` does not move the existing training Jobs, models and inference pipelines. They stay in the previous namespace until you delete them.
- Changing the Kafka provider, or switching a bundled database to an external one, does not migrate the stored data.
- Connections keep the settings and image they were created with. Changes to `opentwinsv2.orchestration.*`, such as the Benthos image or the Kafka topic, apply only to connections created afterwards. Recreate the existing ones to apply the changes.
- Inference pipelines keep the service addresses and worker image they were created with. Save each pipeline again to apply the changes.
- Changing the tag of the Apache Kafka image (`opentwinsv2.apacheKafka.image.tag`) upgrades or downgrades Kafka over the stored data. Downgrades may not be supported.

2.0.0-alpha.1 is the first release of OpenTwinsV2, so there are no version-specific upgrade notes yet.

## Uninstall

Remove the release:

```bash
helm uninstall opentwinsv2 -n opentwinsv2
```

`helm uninstall` removes the resources that Helm created. Some resources remain in the cluster and you must delete them yourself:

| Resource | Removed by `helm uninstall` |
|---|---|
| Pods, Services, ConfigMaps, Secrets and the other resources of the components that the chart deploys | Yes |
| Volumes of TimescaleDB, Dgraph, Redpanda, Redis, the Dapr Scheduler, Grafana, MinIO and MLflow | No, delete them to remove the stored data. |
| Volumes of Mosquitto and Apache Kafka | Yes, their data is lost, unless you set `mosquitto.persistence.data.retain` or `opentwinsv2.apacheKafka.persistence.retain` to `true`. |
| Connection pods, with their ConfigMaps and Secrets | No |
| Inference pipelines (CronJobs) | No |
| Models deployed by Bentloy | No |
| Dapr CRDs | No, Helm never removes CRDs. |

A new installation with the same release name and namespace reuses the volumes that remain. To open the kept MinIO data, install it with the same `minio.auth.rootPassword`.

The Dapr Scheduler volumes hold only the actor reminders, not data that you need to keep. They are the largest volumes of the installation (3 × 16 GiB by default), so delete them to free the disk. A new installation reuses them with their old reminders and their original size, even if you change `dapr.dapr_scheduler.cluster.storageSize`.

:::danger

Deleting the volumes deletes the twins, the Things, their time series, the Grafana dashboards, and the trained models and datasets. Back up the volumes that you want to keep before you delete them.

:::

To remove the remaining resources:

1. List the persistent volume claims that remain and delete them:

   ```bash
   kubectl get pvc -n opentwinsv2
   kubectl delete pvc --all -n opentwinsv2
   ```

2. If you installed the machine learning services, delete the inference pipeline CronJobs and the models deployed by Bentloy that remain. They are in the release namespace, or in the namespace set in `global.opentwinsv2.machineLearning.workloadNamespace`:

   ```bash
   kubectl get cronjobs,deployments,services -n opentwinsv2
   ```

3. If you set `opentwinsv2.orchestration.connectionNamespace` or `global.opentwinsv2.machineLearning.workloadNamespace`, delete the resources that remain in those namespaces, or delete the namespaces.

4. Delete the namespace. This removes everything that remains in it:

   ```bash
   kubectl delete namespace opentwinsv2
   ```

If no other application in the cluster uses Dapr, you can also remove the Dapr CRDs:

```bash
kubectl get crds -o name | grep dapr.io | xargs kubectl delete
```

Do not remove them if the cluster runs another OpenTwinsV2 release or another Dapr application.
