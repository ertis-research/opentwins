---
sidebar_position: 3
---

import ThemedImage from '@theme/ThemedImage';

# Architecture

This page describes the architecture of OpenTwinsV2, its components and how data flows from devices to twins.

## Architecture diagram

<div style={{display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-start'}}>
<div style={{flex: '1 1 380px'}}>

OpenTwinsV2 is a set of open-source microservices that run on Kubernetes. Services communicate through events. Each [Thing](./concepts.md#things) runs as an independent actor that keeps its state in sync with the real world, and each [twin](./concepts.md#twins) is a knowledge graph, stored in a graph database, that gives a group of Things structure and meaning. The figure shows the reference architecture, organized in four layers:

- The **presentation layer** contains the components that users and external systems interact with: the user interface, visualization services, 3D rendering and AR/VR, and the API they consume.
- The **logic layer** contains the core of the platform: the services that manage Things and twins, and the orchestration service that coordinates them.
- The **persistence layer** contains the databases, each specialized in one kind of data.
- The **data processing layer** receives, transforms and distributes data: brokers, data pipelines, data collection services and machine learning.

Components with a dotted border in the figure are optional.

</div>
<div style={{flex: '0 1 380px'}}>

<ThemedImage
  alt="OpenTwinsV2 architecture in four layers: presentation, logic, persistence and data processing"
  sources={{
    light: require('./img/architecture.png').default,
    dark: require('./img/architecture-dark.png').default,
  }}
/>

</div>
</div>

## Components

This section describes the components that OpenTwinsV2 deploys, layer by layer.

### Presentation layer

- **Grafana app.** The OpenTwinsV2 app is the user interface of the platform. You use it to manage Things, twins, resources and semantics. It runs inside Grafana and reaches the backend services through the Grafana plugin proxy, so your browser does not call them directly. See [Grafana app tour](./grafana-app-tour.md).
- **Grafana.** Besides hosting the app, Grafana provides dashboards for the data of your Things. See [Visualize Thing data](../guides/dashboards/visualize-thing-data.md).
- **Unity plugin.** An optional Grafana plugin, reused from OpenTwins v1, that renders 3D models and AR/VR experiences linked to your data.

### Logic layer

The core services are written in C# (.NET 8) and run on [Dapr](https://dapr.io/), the Distributed Application Runtime. Dapr runs next to each service as a sidecar and provides the building blocks that a distributed application needs, so the services contain only the platform logic:

- **Service invocation.** Services call each other through their Dapr sidecars, by name, with retries and service discovery handled by Dapr.
- **Virtual actors.** Each Thing is a Dapr actor. Dapr activates the actor when it receives an event or a request, restores its last saved state, and deactivates it when it is idle. This lets the platform manage many Things without keeping all of them in memory.
- **Publish and subscribe.** Services publish and consume events through a Dapr pub/sub component, which connects to the data pipelines (Redpanda or Kafka).
- **State management.** Actors save their state through a Dapr state store component, backed by Redis.

Because services access the broker and the state store only through Dapr components, you can change the underlying infrastructure by changing the component configuration, without changing the services. Dapr also supports resiliency policies, such as retries, timeouts and circuit breakers, for these connections.

- **Orchestration service.** The entry point of the platform. It acts as a gateway that routes requests to the Things and Twins services. It also manages [connections](../guides/connections/how-connections-work.md): for each connection, it creates a pod in Kubernetes, with the configuration and credentials it needs.
- **Things service.** Stores the Thing Descriptions and manages the Things. Each Thing runs as a Dapr virtual actor that holds its current state, evaluates its rules and emits events. Dapr activates an actor when it receives an event or a request, and deactivates it when it is idle.
- **Twins service.** Manages twins, ontologies and shape graphs in the graph database. It imports and exports graphs (Turtle, JSON-LD and N-Quads), validates them with SHACL, answers SPARQL queries and creates twins from ontologies. It is the only service that accesses the graph database.
- **Events service.** Receives the events published to the data pipelines and delivers each one to the Things that subscribe to its type. It keeps one queue per Thing, so each Thing processes its events in order.

### Persistence layer

| Database | Technology | What it stores |
|---|---|---|
| Structured database | PostgreSQL | Thing Descriptions and event subscriptions |
| Time-series database | TimescaleDB (a PostgreSQL extension) | The history of the state of each Thing, for dashboards and analysis |
| State store | Redis | The current state of each Thing actor |
| Knowledge graph database | Dgraph | Twins, ontologies and shape graphs |

By default, the structured database and the time-series database are the same PostgreSQL instance, with the TimescaleDB extension.

### Data processing layer

- **Message brokers.** Devices publish their data to a broker. OpenTwinsV2 deploys an MQTT broker (Mosquitto) by default. Connections can also read from brokers that you run yourself, such as Kafka, RabbitMQ (AMQP) or NATS.
- **Data pipelines.** A Kafka-compatible broker (Redpanda by default) carries all events between components.
- **Connections.** Each connection is a [Benthos](https://github.com/redpanda-data/benthos) pod that reads from one source, wraps each message in a CloudEvent and publishes it to the data pipelines. Connections are [resource Things](./concepts.md#resource-things).
- **Machine learning (optional).** kMLOps trains models and registers them in MLflow, with MinIO as artifact storage. Bentloy builds and serves the models registered in MLflow. The inference pipelines service runs each [inference pipeline](../guides/inference-pipelines/create-an-inference-pipeline.md) as a scheduled Kubernetes job that calls a served model and publishes the prediction as an event. To enable these components, see [Machine learning](../installation/optional-components/machine-learning.md).

### Differences from the architecture diagram

The [architecture diagram](#architecture-diagram) shows the reference design of OpenTwinsV2. The current implementation differs from it in some components:

| In the figure | In the current implementation |
|---|---|
| **OpenTwins API** (Python) | Not available yet. For now, the [Orchestration service](#logic-layer) acts as the API gateway and routes requests to the Things and Twins services. A dedicated API that adds authentication and authorization is planned. |
| The orchestration service deploys **WoT things services** and **twins services** on demand | The Orchestration service deploys [connections](./concepts.md#resource-things) on demand. On-demand deployment of Things and Twins services is planned; for now, they are deployed once, with the platform. |
| Not shown | The [Events service](#logic-layer) routes events from the data pipelines to the Things that subscribe to them. |
| **Data pipelines** on Apache Kafka | A Kafka-compatible broker: Redpanda by default, or Apache Kafka. |
| **Data mapping services** (Kafka Streams) | Not available yet. |
| **IA/ML engine** (Kafka-ML) | An ecosystem based on MLflow: kMLOps for training, Bentloy for serving and the inference pipelines service. Kafka-ML can also be integrated. |
| **Simulation engine** (Python and FMI) | Not available yet. |
| **Data input API** (GeoJSON, CSV) | Not available as a separate service. You can [send data to a Thing over HTTP](../guides/connections/send-data-over-http.md) through the Things API. |

## Data flow from device to twin

The following steps describe the path of a message from a device to the state of a Thing:

1. A device publishes a message to an MQTT topic.
2. The connection that listens to that topic receives the message. It wraps the message in a CloudEvent with the type `mqtt:telemetry` and the ID of the connection as the source, and publishes it to the `opentwinsv2.events` topic.
3. The Events service consumes the event and looks up the Things that subscribe to the `mqtt:telemetry` type. It adds the event to the queue of each of those Things.
4. Each Thing actor receives the event. If the Thing restricts the subscription to specific sources, it ignores events from other sources.
5. The actor evaluates its rules. It updates its state in the state store, recalculates its derived properties and emits the events that the rules specify. The state change is also recorded in the time-series database.
6. The emitted events go back to `opentwinsv2.events`, where other Things can react to them.
7. When you query a twin that contains the Thing, the Twins service includes the current state of the Thing.

There are two variations of this flow:

- **Fast path.** If the subscription is marked with `otv2:autoEmitState`, the Events service does not deliver the event to the Thing. It publishes the event data to the `thing.state.changed` topic instead, and the data is stored in the time-series database. See [Behaviour](./concepts.md#behaviour).
- **HTTP.** You can send data to a Thing with an HTTP request instead of a broker. The Things service delivers the request directly to the Thing actor, as an event of type `api:update`, without going through the data pipelines. See [Send data over HTTP](../guides/connections/send-data-over-http.md).

## Event model

All events in OpenTwinsV2 follow the [CloudEvents](https://cloudevents.io/) specification. The fields that matter most are:

- `type`: the name of the event. Things subscribe to events by their type.
- `source`: the ID of the component that produced the event. Things can restrict a subscription to specific sources.
- `data`: the content of the event. Rules access it as `payload`.

The following table lists the events that each component produces:

<!-- TODO: the inference pipeline source will change from urn:model:<model> to the ID of the pipeline Thing (urn:inference-pipelines:<slug>). Update this row when it changes. -->

| Producer | `type` | `source` | `data` |
|---|---|---|---|
| Connection | `<input>:telemetry`, for example `mqtt:telemetry` | ID of the connection | The original message |
| HTTP request to a Thing | `api:update` | `http` | The request body |
| Thing | The event name in the rule, for example `overheating` | ID of the Thing | The Thing ID, the event that triggered the rule, and the previous and current state |
| Inference pipeline | The event type configured in the pipeline | `urn:model:<model>` | The model outputs and inputs |

The platform uses the following topics:

| Topic | Content |
|---|---|
| `opentwinsv2.events` | The main topic. Connections, Things and inference pipelines publish their events here. |
| `thing.state.changed` | Data from fast-path subscriptions, which is written to the time-series database. |
| `update-things`, `delete-things` | Internal topics that the Twins service uses to create, update and delete Things when you create or change a twin. |

For the full event format, see [Event format](../reference/event-format.md).

## Storage and infrastructure dependencies

OpenTwinsV2 is installed with a Helm chart that deploys the services and their dependencies. The following table lists the versions included in OpenTwinsV2 chart version 2.0.0-alpha.1. The chart version is the version of the Helm chart that deploys each component; the app version is the version of the component itself.

<div className="fixed-columns-table">

| Dependency | Used for | Chart version | App version |
|---|---|---|---|
| [Dapr](https://dapr.io/) | Service invocation, virtual actors, publish and subscribe, and state management | 1.18.4 | 1.18.4 |
| [Redpanda](https://www.redpanda.com/) | Data pipelines (default Kafka-compatible broker) | 26.2.3 | 26.2.2 |
| [Apache Kafka](https://kafka.apache.org/) | Data pipelines (alternative to Redpanda) | 2.0.0-alpha.1 | 4.4.0 |
| [Eclipse Mosquitto](https://mosquitto.org/) | MQTT broker for devices | 5.1.0 | 2.1.2 |
| [TimescaleDB](https://www.tigerdata.com/timescaledb) | PostgreSQL database for Thing Descriptions and event subscriptions, and time series | 0.13.10 | 2.30.0 |
| [Redis](https://redis.io/) | Actor state (Dapr state store) | 0.34.32 | 8.10.1 |
| [Dgraph](https://dgraph.io/) | Knowledge graphs | 24.1.4 | 24.1.4 |
| [Grafana](https://grafana.com/) | User interface and dashboards | 13.2.4 | 13.2.1 |
| [Benthos](https://github.com/redpanda-data/benthos) | Connections, deployed on demand by the Orchestration service, and the writer of the fast path | — | `latest` image |

</div>

The machine learning components are optional:

<div className="fixed-columns-table">

| Dependency | Used for | Chart version | App version |
|---|---|---|---|
| [MLflow](https://mlflow.org/) | Model registry and experiment tracking | 0.0.2 | 3.18.0 |
| [MinIO](https://min.io/) | Artifact storage for MLflow | 0.14.0 | 2025.10.15 |
| kMLOps | Model training | 0.0.4 | 0.0.1 |
| Bentloy | Model serving | 0.0.3 | 0.0.1 |
| Inference pipelines service | Scheduled inference | 2.0.0-alpha.1 | 2.0.0-alpha.1 |

</div>

Apache Kafka and the inference pipelines service are part of the OpenTwinsV2 chart itself, so their chart version is the OpenTwinsV2 chart version. Mosquitto is deployed with the bjw-s app-template chart. The Orchestration service creates the Benthos pods of the connections on demand. The chart deploys one more Benthos pod, which writes the fast-path data to the time-series database; it is a temporary patch of the alpha release (see [Temporary patches](../installation/configuration.md#temporary-patches)).

You can use your own Kafka cluster, PostgreSQL, Redis or Dgraph instead of the ones in the chart. See [Configuration](../installation/configuration.md).

The chart also deploys administration tools: [Kafka UI](https://github.com/kafbat/kafka-ui) (chart 1.6.5, app 1.5.0) for the data pipelines, Ratel for Dgraph (included in the Dgraph chart) and the [Dapr dashboard](https://github.com/dapr/dashboard) (chart 0.15.0, app 0.15.0).
