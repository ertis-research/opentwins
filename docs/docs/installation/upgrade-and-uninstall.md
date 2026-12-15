---
sidebar_position: 4
---

# Upgrade and uninstall

This page explains how to upgrade an existing OpenTwinsV2 deployment and how to remove it from your cluster.

## Upgrade

1. Update your local chart index and check the available chart versions:

   ```bash
   helm repo update
   helm search repo ertis/opentwinsv2 --versions
   ```

2. Check the chart version that is installed now:

   ```bash
   helm list -n opentwinsv2
   ```

3. Upgrade the release with the same values file that you used to install it:

   ```bash
   helm upgrade opentwinsv2 ertis/opentwinsv2 -n opentwinsv2 -f my-values.yaml
   ```

   To install a specific chart version, add `--version <chart-version>`.

:::warning

Always pass your values file, or the same `--set` flags, to `helm upgrade`. Values that you leave out return to their defaults: for example, Dapr is installed again, or the machine learning services are removed.

:::

After the upgrade, Helm runs the same Jobs as in the installation: one creates any missing database tables, and the other restarts the OpenTwinsV2 services. Watch the pods until they are running again:

```bash
kubectl get pods -n opentwinsv2 -w
```

Keep in mind the following when you change values in an upgrade:

- Changing `timescaledb.auth.postgresPassword` does not change the password stored in the existing database.
- Changing the Kafka provider, or switching a bundled database to an external one, does not migrate the stored data.
- Connections keep the settings and image they were created with. Changes to `opentwinsv2.orchestration.*`, such as the Benthos image or the Kafka topic, apply only to connections created afterwards. Recreate the existing ones to apply the changes.
- Inference pipelines keep the service addresses and worker image they were created with. Save each pipeline again to apply the changes.
- Changing the tag of the Apache Kafka image (`opentwinsv2.apacheKafka.image.tag`) upgrades or downgrades Kafka over the stored data. Downgrades may not be supported.

<!-- TODO: Add version-specific upgrade notes when OpenTwinsV2 has its first release. -->

## Uninstall

Remove the release:

```bash
helm uninstall opentwinsv2 -n opentwinsv2
```

`helm uninstall` removes the resources that Helm created. Some resources remain in the cluster and you must delete them yourself:

| Resource | Removed by `helm uninstall` |
|---|---|
| Volumes of TimescaleDB, Dgraph, Redpanda and Redis | No, delete them to remove the stored data. |
| Volumes of Mosquitto, Apache Kafka, MinIO, MLflow and kMLOps | Yes, their data is lost. |
| Connection pods, with their ConfigMaps and Secrets | No |
| Inference pipelines (CronJobs) | No |
| Models deployed by Bentloy | No |
| Dapr CRDs | No, Helm never removes CRDs. |

:::danger

Back up the volumes that you want to keep before you uninstall. The volumes of Mosquitto, Apache Kafka, MinIO, MLflow and kMLOps are deleted with the release, so trained models and datasets stored in MinIO and MLflow are lost.

:::

To remove the remaining resources:

1. List the persistent volume claims that remain and delete them:

   ```bash
   kubectl get pvc -n opentwinsv2
   kubectl delete pvc --all -n opentwinsv2
   ```

2. If you installed the machine learning services, delete the inference pipeline CronJobs and the models deployed by Bentloy that remain in the namespace:

   ```bash
   kubectl get cronjobs,deployments,services -n opentwinsv2
   ```

3. If you set `opentwinsv2.orchestration.connectionNamespace`, delete the connection pods in that namespace, or delete the namespace.

4. Delete the namespace. This removes everything that remains in it:

   ```bash
   kubectl delete namespace opentwinsv2
   ```

If no other application in the cluster uses Dapr, you can also remove the Dapr CRDs:

```bash
kubectl get crds -o name | grep dapr.io | xargs kubectl delete
```

Do not remove them if the cluster runs another OpenTwinsV2 release or another Dapr application.
