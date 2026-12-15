---
sidebar_position: 2
---

# Core concepts

This page explains the main concepts used throughout OpenTwinsV2, from Things and Thing Descriptions to twins, ontologies and resource Things.

## Composite digital twins

OpenTwinsV2 is designed to build complex digital twins by composing simpler ones.

- An **atomic twin** represents an entity that, for your purpose, does not need to be split into smaller parts. For example, a single pump.
- A **composite twin** combines several twins to represent a more complex entity. For example, a production line made of machines.

Twins can be composed in three ways, and a single twin can mix them:

| Composition | What it combines | Typical relationship | Example |
|---|---|---|---|
| Vertical | The same system at different levels of detail | Hierarchical: a parent and its parts | An airport, its terminals and their gates |
| Horizontal | Different views of the same entity at the same level | Peer: the views are equals | Maintenance and fuel-efficiency views of one aircraft |
| Transversal | Independent systems that interact in a shared environment | Associative: a named link between systems | A flight that relates an aircraft to its departure and arrival airports |

The following figure shows the three examples from the table. In each case, the twin in the digital space describes the real entities below it.

![Vertical, horizontal and transversal composition illustrated with an airport, an aircraft and a flight](./img/composition-types.png)

## Two layers: Things and twins

To support all three kinds of composition, OpenTwinsV2 separates two layers:

- **Things** mirror the real world. Each Thing receives data from its real counterpart, keeps its current state and reacts to events. Things exchange events with each other, so together they form a live, decentralized network.
- **Twins** give that network meaning. A twin is a knowledge graph that selects the Things relevant to a purpose and describes how they relate. While Things form a decentralized network, a twin is a centralized, contextualized view of a subset of that network, which it can enrich with information that only makes sense for its purpose. It stores structure and metadata, not the high-frequency data. Each twin is also exposed as a Thing, so it can take part in other twins.

When you query a twin, OpenTwinsV2 combines the graph with the current state of its Things. Fast-changing data therefore stays in the layer built for it, while the graph stays small and stable.

The following figure shows how these layers fit together:

<div style={{display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center'}}>
<div style={{flex: '0 1 280px'}}>

![The proxy layer of WoT Things and the twin layer with its knowledge graph and domain ontology](./img/things-and-twins.png)

</div>
<div style={{flex: '1 1 320px'}}>

- The **proxy** is the network of Things. Each Thing describes a real object (RO) or a resource, such as a data source, a model or a service, and gives access to it.
- The **twin** is the knowledge graph. Its nodes link to Things in the proxy, and it follows a **context**: the purpose for which you build it.
- The **domain ontology** is optional. When you use one, both the knowledge graph and the Things match its vocabulary, so different twins of the same domain share the same structure and meaning.
- The **processing layer** moves data between the real space and the digital space. In OpenTwinsV2 this role is played by [connections](#resource-things) and the event pipeline.

</div>
</div>

## Things

A **Thing** is any physical or virtual entity that OpenTwinsV2 keeps in sync: a sensor, a machine, a vehicle, a room or a software service. Each Thing has:

- **An ID.** A URN of the form `urn:<namespace>:<name>`, for example `urn:dev:plant:pump-1`.
- **A Thing Description (TD).** A JSON document that follows the [W3C Web of Things (WoT) Thing Description](https://www.w3.org/TR/wot-thing-description11/) standard.
- **A current state.** The latest values of its properties. OpenTwinsV2 also stores every state change as a time series, so you can query the history of a Thing and build dashboards with it.
- **A behaviour.** How it reacts to the events it receives: updating its state, emitting new events or deriving values. You define it in the TD. See [Behaviour](#behaviour).

A TD describes what a Thing exposes through three kinds of interaction affordances:

- **Properties** describe the state of the Thing, such as `temperature` or `power`.
- **Events** are notifications that the Thing emits when something significant happens, such as `overheating`.
- **Actions** are operations that the Thing can perform, such as `toggle`.

A TD can also contain **links** to other Things, for example to state that a power meter has two devices as parts. Links represent relationships that exist in the real world, so they belong to the Thing itself and not to a particular twin. They appear in every twin that contains both Things. If you add a link between two Things that are already in a twin, the relationship appears in that twin automatically.

OpenTwinsV2 distinguishes two kinds of Thing: [domain Things](#domain-things), which you create to model your environment, and [resource Things](#resource-things), which represent services that OpenTwinsV2 deploys and manages for you, such as connections and inference pipelines.

:::warning

You can declare actions in a TD, but OpenTwinsV2 does not execute them yet.

:::

### Domain Things

A **domain Thing** represents an entity of the environment you want to model. It can be physical or virtual, real or hypothetical, and at any level of abstraction: from a single sensor or vehicle to a building or a whole plant.

You create and describe domain Things yourself, in the Grafana app or through the API. You decide which properties, events and actions they expose, and how they behave. Their data reaches them as events: from devices through connections, from other Things, or from inference pipelines.

:::note

In the research article that describes OpenTwinsV2, domain Things are called *RO Things* (real-object Things).

:::

For details, see [Create a Thing](../guides/things/domain-things/create-a-thing.mdx) and [Describe a Thing](../guides/things/domain-things/describe-a-thing.md).

### Resource Things

A **resource Thing** is a Thing that OpenTwinsV2 runs as a workload in the cluster. It does not represent an entity of your domain; it provides a service to domain Things. Because it is a Thing, it has a TD and a state, and you can inspect it like any other Thing. There are two kinds:

- **Connections** bring external data into the platform. Each connection runs as its own pod, reads from a source such as an MQTT broker or a Kafka cluster, and publishes the data as events. Their IDs have the form `urn:connections:<input>:<identifier>`. See [How connections work](../guides/connections/how-connections-work.md).
- **Inference pipelines** run a deployed model on a schedule. Each run gathers the model inputs, which can come from the state of Things or be static values, calls the model and publishes the prediction as an event. Their IDs have the form `urn:inference-pipelines:<slug>`. See [Create an inference pipeline](../guides/inference-pipelines/create-an-inference-pipeline.md).

For an introduction, see [Resource Things](../guides/things/resource-things.md).

### Behaviour

A Thing does not only store data: it reacts to events, as its real counterpart would. You define this behaviour declaratively in the TD, with fields of the `otv2:` extension. You do not write or deploy code.

- **Subscribed events** (`otv2:subscribedEvents`) list the events a Thing listens to. An event can come from a device, from another Thing or from an inference pipeline. You can restrict a subscription to specific sources.
- **Rules** (`otv2:rules`) decide what to do when an event arrives. Each rule has a condition (`otv2:if`) and a list of effects (`otv2:then`). An effect can update the state (`otv2:updateState`) or emit a new event (`otv2:emitEvent`), which other Things can react to.
- **Derived properties** (`otv2:jsonLogic` on a property) compute a value from other properties, for example a total from two partial values. OpenTwinsV2 recalculates them when their inputs change.

Conditions, effects and derived properties are written in [JSON Logic](https://jsonlogic.com/). In a rule, `eventName` is the type of the incoming event and `payload` is its data. The following excerpt of a TD updates the `temperature` property each time the MQTT connection `urn:connections:mqtt:lamp-1` delivers a message, and then emits an `overheating` event:

```json
{
  "id": "urn:dev:plant:lamp-1",
  "title": "Lamp 1",
  "otv2:subscribedEvents": [
    {
      "otv2:event": "mqtt:telemetry",
      "otv2:source": ["urn:connections:mqtt:lamp-1"]
    }
  ],
  "otv2:rules": {
    "updateTemperature": {
      "otv2:if": { "==": [{ "var": "eventName" }, "mqtt:telemetry"] },
      "otv2:then": {
        "otv2:updateState": {
          "temperature": { "value": { "var": "payload.temperature" } }
        },
        "otv2:emitEvent": [{ "event": "overheating" }]
      }
    }
  },
  "properties": {
    "temperature": { "type": "number" }
  },
  "events": {
    "overheating": { "data": { "type": "string" } }
  }
}
```

When you only need to record the values of an event as a time series, you can mark the subscription with `otv2:autoEmitState`. OpenTwinsV2 then sends the event data straight to time-series storage through a fast path, without passing it through the Thing. This reduces the load on the platform when data arrives at a high rate.

:::warning

Events on the fast path do not reach the Thing itself. They do not run rules, do not recalculate derived properties and do not change the current state of the Thing. Use the fast path only for data that you read from the time series, for example in dashboards.

:::

For details, see [React to events](../guides/things/domain-things/react-to-events.md), [Automate with rules](../guides/things/domain-things/automate-with-rules.md) and [Derived properties](../guides/things/domain-things/derived-properties.md). For the full list of fields, see the [Thing Description extension reference](../reference/thing-description-extension.md).

## Twins

In OpenTwinsV2, **a digital twin is defined by its knowledge graph**. The graph states which entities make up the twin, what they are and how they relate. Things provide the live data, but it is the graph that turns a set of Things into a twin.

Each twin is built for a specific purpose, such as monitoring a production line or optimizing ground operations at an airport. Like a Thing, it has a URN as its ID. Its nodes can be:

- **Things.** The same Thing can belong to many twins. You can add Things that already exist or define new ones while you build the twin.
- **Context nodes.** They only exist inside the twin to give it context, such as a zone, a floor or a department. They can hold fixed values, but they receive no live data and are not registered as Things.

A node can also have a **type** (`@type`) that points to another node, for example to state that `Pump A` is a `Pump`. Types classify the nodes of a twin by what they are, not only by how they are connected. This adds meaning to the graph and lets you work with all the nodes of a kind at once. For example, you can query every `Pump` with SPARQL, or define validation rules that apply to every node of a type. When you create a twin from an [ontology](#ontologies-and-shape-graphs), its nodes take their types from the classes of the ontology.

Each twin also has its own Thing, which represents the twin as a whole. Through this Thing, you can include a twin as a node of another twin. For example, a fleet twin can include the twin of each aircraft. This is how you build composite twins from other twins.

Edges between nodes are **relationships**. OpenTwinsV2 supports three kinds:

- **Associative**: a relationship with a name you choose, such as `monitors` or `feeds`. It can go in one direction or both.
- **Aggregation** (`otv2:hasPart`): one node groups others that can also exist on their own. For example, a fleet has cars.
- **Composition** (`otv2:hasChild`): one node is made of others that only make sense as part of it. For example, a machine has its motor.

A relationship that you draw in a twin belongs only to that twin. Use it to add context, or to model scenarios that are not real, such as "what if this pump fed the other tank?". A WoT link in a TD, in contrast, is part of the Thing and appears in every twin that contains it.

:::info

Links and relationships describe structure; they do not move data. If a parent Thing must update when its parts change, the parts must emit events and the parent must subscribe to them.

:::

For details, see [Create a twin](../guides/twins/create-a-twin.mdx) and [Model relationships](../guides/twins/model-relationships.md).

## Ontologies and shape graphs

An **ontology** defines the vocabulary of a domain: the classes of entities that exist, their attributes and the relationships allowed between them. For example, an airport ontology can define the classes `Airport`, `Terminal` and `Gate`, and state that an airport has terminals.

Ontologies are optional. You can build a twin from scratch and add an ontology later. When you use one, it acts as a template: you create a twin by instantiating its classes, so that twins in the same domain share a common structure and meaning.

A **shape graph** is a set of [SHACL](https://www.w3.org/TR/shacl/) rules that a twin graph must satisfy, for example "every gate belongs to exactly one terminal". You use shape graphs to validate twins, for example when you import one.

Because twins are knowledge graphs, you can also query them with SPARQL.

For details, see [Manage ontologies](../guides/semantics/manage-ontologies.md), [Create a twin from an ontology](../guides/twins/create-a-twin-from-an-ontology.md), [Validate with SHACL](../guides/semantics/validate-with-shacl.md) and [Query with SPARQL](../guides/semantics/query-with-sparql.md).

## Models

A **model** is a machine learning model that you train and deploy in OpenTwinsV2. A model does not act on its own: [inference pipelines](#resource-things) run it on the data of your Things and bring its predictions back into the platform. The machine learning components are optional and are disabled by default.

The lifecycle of a model has three steps:

1. **Train.** You train a model from a CSV dataset. Each training run is recorded as a new version of the model. See [Train a model](../guides/models/train-a-model.md).
2. **Deploy.** You deploy a version of the model as a service that answers prediction requests. See [Deploy and test a model](../guides/models/deploy-and-test-a-model.md).
3. **Use it in an inference pipeline.** You create an inference pipeline that runs the deployed model on a schedule. See [Create an inference pipeline](../guides/inference-pipelines/create-an-inference-pipeline.md).

On each run, an inference pipeline:

1. Collects the model inputs. An input can be a property read from the current state of a Thing, or a static value that you set in the pipeline. A pipeline can combine both kinds, or have no inputs at all.
2. Sends the inputs to the deployed model.
3. Publishes the prediction as an event, together with the inputs that produced it.

Your Things can subscribe to that event and react to it with rules, like any other event. For example, a pump can switch to a `maintenanceRequired` state when the predicted failure probability exceeds a threshold. See [Use predictions in Things](../guides/inference-pipelines/use-predictions-in-things.md).

Models are not Things: they have no TD and do not appear in twins. Inference pipelines, in contrast, are resource Things, so you can inspect them like any other Thing. To edit, pause, run on demand or delete them, see [Manage inference pipelines](../guides/inference-pipelines/manage-inference-pipelines.md).
