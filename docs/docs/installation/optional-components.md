---
sidebar_position: 2
---

# Optional components

This page explains how to enable the optional machine learning services through Helm values.

:::note

This page is under construction.

:::

## Machine learning services

<!-- TODO: kMLOps (Ludwig training jobs), MLflow (tracking and model registry), MinIO (datasets), Bentloy (BentoML model serving, Kaniko image builds) and inference pipelines (CronJobs). All are disabled by default. -->

## Enable the services

<!-- TODO: tags.machineLearning=true; bentloy.registry.* (required: container registry the cluster can push to and pull from); optional external MLflow/MinIO (global.opentwinsv2.machineLearning.*). Note: training pods need outbound PyPI access; no GPU support. -->

## Verify the services

<!-- TODO: kubectl get pods; port-forward commands (MLflow 5000, kMLOps 8000, Bentloy 8001, inference pipelines 8002); Models and Inference Pipelines pages load in the app. -->
