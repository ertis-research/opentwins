---
sidebar_position: 3
---

# Configuration

This page describes the most common Helm values used to configure an OpenTwinsV2 deployment.

:::note

This page is under construction.

:::

## Messaging (Kafka provider)

<!-- TODO: global.opentwinsv2.kafka.provider: redpanda (default), kafka or external (externalBrokers). Changing provider does not migrate data. -->

## External databases

<!-- TODO: externalTimescaledb, externalRedis, externalDgraph, connectionString. -->

## Existing Dapr installation

<!-- TODO: dapr.enabled=false and dapr-dashboard.enabled=false when Dapr is already installed; version compatibility. One release per namespace. -->

## Connections namespace

<!-- TODO: opentwinsv2.orchestration.connectionNamespace (create the namespace first). -->

## Exposure and ports

<!-- TODO: Services, ingress and node ports. -->

## Storage

<!-- TODO: Persistent volumes and storage classes. -->

## Credentials

<!-- TODO: timescaledb.auth.postgresPassword (default must be changed; changing it after install does not update the database), MinIO root credentials, Grafana admin. No authentication on Kafka UI, Dgraph, Redis, Mosquitto by default. -->

## MQTT broker

<!-- TODO: Configure the bundled Mosquitto broker or use an external one. -->

## Values reference

<!-- TODO: Full list of Helm values. -->
