---
sidebar_position: 5
---

# Project status

This page summarizes the current maturity of OpenTwinsV2 and the limitations you should be aware of before using it.

## Current status

OpenTwinsV2 is under active development. The current release is **2.0.0-alpha.1**, the first pre-release of OpenTwinsV2. The services, the Grafana app and the Helm chart share this version. During the alpha and beta releases, APIs, Thing Description extensions and Helm values can change between releases without a migration path.

:::warning

OpenTwinsV2 is not production-ready yet. Use it for research, prototypes and evaluation, in environments that are not exposed to untrusted networks.

:::

The core of the platform is complete and you can use it end to end:

- Create Things, define their behaviour with rules and derived properties, and store their state history.
- Build twins as knowledge graphs, nest them, import and export them, query them with SPARQL and validate them with SHACL.
- Connect devices through MQTT, Kafka and other inputs.
- Train, deploy and run machine learning models, and feed their predictions back into Things.
- Explore and manage everything from the Grafana app.

The following features are planned:

- **Authenticated API.** A dedicated API that adds authentication and authorization in front of the services. See [Security](#security).
- **On-demand deployment of the Things and Twins services.** Today, the Orchestration service deploys only connections on demand.
- **Action execution.** Things declare actions, but OpenTwinsV2 does not execute them yet.
- **Multiple event types per connection.** A connection will emit different events depending on the topic the message comes from.
- **Data mapping** between incoming messages and Thing properties.
- **Simulation**, reusing the OpenTwins v1 simulation engine.

To report a problem or request a feature, open an issue in the [OpenTwins repository](https://github.com/ertis-research/opentwins/issues).

## Known limitations

### Security

:::warning

None of the APIs require authentication: the core services (Things, Twins, Events and Orchestration), kMLOps, Bentloy and the inference pipelines service accept any request that reaches them. The connection between the services and Kafka does not use TLS.

:::

Until the authenticated API is available, follow these practices:

- Do not expose the services outside the cluster. Restrict access with Kubernetes network policies or a firewall.
- Set your own passwords for TimescaleDB, Grafana and, with the machine learning services, MinIO when you install OpenTwinsV2. See [Choose the passwords](../installation/install.md#choose-the-passwords).

### Things

- Actions are declared in the Thing Description but are not executed. Rules that use `otv2:invokeAction` have no effect.

### Semantics

- The Grafana app has no validation page yet. Validate twins against shape graphs through the REST API instead. See [Validate with SHACL](../guides/semantics/validate-with-shacl.md).
- You can export twins as N-Quads, but you cannot export ontologies in that format. Use Turtle or JSON-LD instead.

### Connections

- You can create and delete connections, but you cannot edit them. To change a connection, delete it and create it again.
- A connection emits all its messages with the same event type (`<input>:telemetry`, for example `mqtt:telemetry`), and the event does not keep the topic the message came from. If several devices share a connection, for example through a wildcard subscription, Things cannot tell their messages apart unless each message includes a device identifier. For more information, see [How connections work](../guides/connections/how-connections-work.md).

### Machine learning

- kMLOps trains models on CPU only. GPUs are not supported.
- kMLOps keeps the logs of a training job for about 60 seconds after the job ends. Check them while the job runs. See [Monitor training](../guides/models/monitor-training.md).
- If an inference pipeline run fails and is retried, it can publish the same prediction event more than once. Make the Things that consume predictions tolerate duplicate events.
- The run history of an inference pipeline is kept for about 60 seconds after a run ends.
- Inference pipeline schedules do not set a time zone. Kubernetes evaluates them in the time zone of the cluster, which is usually UTC.
