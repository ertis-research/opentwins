---
sidebar_position: 1
---

# Introduction

OpenTwinsV2 is an open-source platform for building composite digital twins: complex twins assembled from simpler ones. This page introduces its purpose, key features and typical use cases.

:::info

This documentation covers OpenTwinsV2 **2.0.0-alpha.1**, a pre-release under active development. For the documentation of OpenTwins v1, choose **v1** in the version menu at the top of the page.

:::

## What is OpenTwinsV2

A digital twin is a digital representation of a real asset, process or system. It brings together the data, models and services you need to understand that entity and make decisions about it. For a large environment, such as a factory, an airport or an irrigation network, building one monolithic twin is costly and often impractical. A more manageable approach is to model each part on its own and then compose the parts into a larger twin.

OpenTwinsV2 is built around this idea of composition. It separates two concerns:

- **Synchronization with the real world.** Each real or virtual entity is represented by a [Thing](./concepts.md#things), described with a W3C Web of Things (WoT) Thing Description. A Thing receives data, keeps its current state and reacts to events. Things form a decentralized network that mirrors the real environment.
- **Representation and meaning.** A [twin](./concepts.md#twins) is a knowledge graph whose nodes reference Things and whose edges describe how they relate. A twin stores structure and metadata, not high-frequency telemetry. It gives a view of the environment for a specific purpose.

Because a twin only references Things, the same Thing can take part in several twins, each built for a different purpose. Each twin is also exposed as a Thing, so you can include a twin in other twins. With the same mechanisms you can model a single entity, a hierarchy of parts, or the interaction of independent systems.

OpenTwinsV2 is a **low-code platform**. You build twins in a visual editor, connect data sources by filling in a form, and define how Things behave with declarative rules inside their Thing Descriptions. You can also train and deploy machine learning models without writing training or serving code. Everything you can do in the Grafana app is also available through REST APIs, so you can automate it.

OpenTwinsV2 runs on Kubernetes as a set of microservices. Communication between them is event-driven, and each Thing runs as an independent actor. For details, see [Architecture](./architecture.md).

## Key features

- **Things based on W3C WoT.** You describe each entity with a standard Thing Description (properties, events, actions and links). OpenTwinsV2 adds a small `otv2:` extension for behaviour.
- **Declarative behaviour.** Things subscribe to events and react with rules written in [JSON Logic](https://jsonlogic.com/): they update their state, emit new events or derive properties from other values. You do not write or deploy code for this.
- **Twins as knowledge graphs.** You build twins in a visual editor or import them as Turtle, JSON-LD or N-Quads. A twin can combine Things, context nodes and associative, aggregation and composition relationships.
- **Ontologies and semantics.** You can create twins from an ontology, validate them with SHACL shape graphs and query them with SPARQL.
- **Connections.** You bring data from MQTT brokers, Kafka clusters and other sources into the platform without writing integration code. Each connection runs as its own workload.
- **Machine learning (optional).** An ecosystem based on MLflow covers the whole model lifecycle. You train models from CSV datasets, deploy them and run inference pipelines on a schedule. The predictions reach your Things as events.
- **Grafana app.** You manage Things, twins, resources and semantics from a single web interface, and you build dashboards on the stored time series.

## Typical use cases

OpenTwinsV2 is not tied to a specific domain. You can use it for any system whose entities produce data, especially when the relationships between those entities matter as much as the data itself. Some examples:

- **Industrial monitoring.** Model a plant as production lines, machines and sensors. Derive line-level indicators from machine data.
- **Transport and logistics.** Model an airport with its terminals and gates, and relate it to the aircraft and flights that use it. See the [airport twin example](../examples/airport-twin.md).
- **Smart buildings and cities.** Combine rooms, equipment and environmental sensors. Add context such as zones or departments that has no live data of its own.
- **Predictive maintenance.** Train a model on historical data and run it periodically on the current state of your Things to anticipate failures. See the [predictive maintenance example](../examples/predictive-maintenance.md).
- **Other domains.** For example, agriculture and water management, energy networks or healthcare: any environment with connected entities that produce data.

## What changed from v1

OpenTwinsV2 is a redesign of OpenTwins v1, mainly to remove the scalability limits of v1 and to support composition more fully.

In v1, Eclipse Ditto became a bottleneck as the number of twins and the message rate grew. Latency increased and messages were lost under load. In the evaluation of the v2 design, latency stayed around one second or below and no messages were lost, even with 5,000 devices publishing every 0.2 seconds. Composition was the other driver: v1 could only express hierarchies, while v2 can express hierarchical, associative and peer relationships between Things.

The following table summarizes the main differences:

| Area | OpenTwins v1 | OpenTwinsV2 |
|---|---|---|
| Thing management | Eclipse Ditto | Things service, with one Dapr actor per Thing |
| Thing model | Ditto Thing model | W3C WoT Thing Description with the `otv2:` extension |
| Composition | Parent references between Things | Twins as knowledge graphs in Dgraph, with typed relationships |
| Semantics | No native semantic support | Ontologies, SHACL validation and SPARQL queries |
| Time-series storage | InfluxDB, through Telegraf | TimescaleDB (PostgreSQL) |
| Messaging | Apache Kafka | Kafka-compatible broker (Redpanda by default) with CloudEvents |
| Machine learning | Kafka-ML | Its own ecosystem based on MLflow, from training to deployment and scheduled inference. Kafka-ML can also be integrated. |
| 3D visualization | Unity | Unity, reusing the v1 components |
| Simulation | Simulation engine (Python scripts and FMI) | Planned, reusing the v1 engine |

:::warning

OpenTwinsV2 is not production-ready yet. Before you use it, read [Project status](./project-status.md).

:::

## Next steps

- Learn the vocabulary of the platform in [Concepts](./concepts.md).
- See how the services fit together in [Architecture](./architecture.md).
- Install the platform with [Install OpenTwinsV2](../installation/install.md), then follow the [Quickstart](../quickstart.mdx).

## How to cite

The concepts, modeling approach and architecture of OpenTwinsV2 are described in the following article. If you use OpenTwinsV2 in your research, please cite it:

> Robles, J., Infante, S., Martín, C., & Díaz, M. (2026). Composite Digital Twins: From Formalization to a Scalable, Semantic Graph-Based Architecture with OpenTwins. *IEEE Transactions on Software Engineering*. [https://doi.org/10.1109/TSE.2026.3727063](https://doi.org/10.1109/TSE.2026.3727063)

```bibtex
@article{robles2026composite,
  title={Composite Digital Twins: From Formalization to a Scalable, Semantic Graph-Based Architecture with OpenTwins},
  author={Robles, Julia and Infante, Sergio and Mart{\'\i}n, Cristian and D{\'\i}az, Manuel},
  journal={IEEE Transactions on Software Engineering},
  year={2026},
  publisher={IEEE}
}
```
