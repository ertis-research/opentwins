---
sidebar_position: 6
---

# Glossary

This page defines the terms used throughout the OpenTwinsV2 documentation.

## Terms

**Affordance**
: An interaction that a Thing offers, as defined by the W3C Web of Things: a property, an action or an event. See [Things](./core-concepts.md#things).

**Aggregation**
: A relationship in a twin where one node groups others that can also exist on their own. It is expressed with `otv2:hasPart`. See [Twins](./core-concepts.md#twins).

**Associative relationship**
: A relationship in a twin between two nodes that do not contain each other, such as "is connected to" or "feeds". See [Twins](./core-concepts.md#twins).

**Behaviour**
: What a Thing does when it receives an event: the events it subscribes to, the rules it runs and the derived properties it computes. See [Behaviour](./core-concepts.md#behaviour).

**CloudEvents**
: The specification that OpenTwinsV2 uses for the format of every event. See [Event model](./architecture.md#event-model).

**Composite digital twin**
: A digital twin built from other digital twins. OpenTwinsV2 supports vertical, horizontal and transversal composition. See [Composite digital twins](./core-concepts.md#composite-digital-twins).

**Composition**
: A relationship in a twin where one node is made of others that only make sense as part of it. It is expressed with `otv2:hasChild`. See [Twins](./core-concepts.md#twins).

**Connection**
: A resource Thing that reads data from a message broker or another input, wraps each message in an event and publishes it to OpenTwinsV2. The Orchestration service deploys each connection as a pod. See [How connections work](../guides/connections/how-connections-work.md).

**Context node**
: A node that exists only inside a twin to give it context, such as a zone, a floor or a department. It can hold fixed values, but it receives no live data and is not registered as a Thing. See [Twins](./core-concepts.md#twins).

**Derived property**
: A Thing property whose value is computed from other properties with a JSON Logic expression (`otv2:jsonLogic`). See [Derived properties](../guides/things/domain-things/derived-properties.md).

**Domain Thing**
: A Thing that represents a real-world entity, such as a device, a machine or a room. See [Domain Things](./core-concepts.md#domain-things).

**Event**
: A message that reports that something happened, such as new telemetry, a state change or a prediction. Things react to events and can emit their own. See [Event model](./architecture.md#event-model).

**Fast path**
: An option of an event subscription (`otv2:autoEmitState`) that stores incoming data directly as a time series, without going through the Thing's rules. See [Behaviour](./core-concepts.md#behaviour).

**Grafana app**
: The OpenTwinsV2 user interface, a Grafana app plugin from which you manage Things, twins, resources and semantics. See [Grafana app tour](./grafana-app-tour.md).

**Inference pipeline**
: A resource Thing that runs a deployed model on a schedule and publishes each prediction as an event that Things can subscribe to. See [Models](./core-concepts.md#models).

**JSON Logic**
: The rule language that OpenTwinsV2 uses for rule conditions and derived properties. See [JSON Logic](https://jsonlogic.com/).

**Knowledge graph**
: A graph of nodes and typed relationships that describes entities and their meaning. In OpenTwinsV2, the knowledge graph of a twin is the definition of that twin. See [Twins](./core-concepts.md#twins).

**Link**
: A relationship between two Things declared in their Thing Descriptions. Links represent relationships that exist in the real world, and they appear automatically in every twin that contains both Things. See [Things](./core-concepts.md#things).

**Model**
: A machine learning model trained with kMLOps, registered in MLflow and served by Bentloy. Models are not Things. See [Models](./core-concepts.md#models).

**Ontology**
: A vocabulary of classes and relationships for a domain, such as SAREF or Brick. You use ontologies to give types to the nodes of a twin. See [Ontologies and shape graphs](./core-concepts.md#ontologies-and-shape-graphs).

**Resource Thing**
: A Thing that represents a service that OpenTwinsV2 deploys and manages for you, such as a connection or an inference pipeline. See [Resource Things](./core-concepts.md#resource-things).

**Rule**
: A condition and a list of effects in a Thing's behaviour (`otv2:rules`). When an event satisfies the condition, the Thing updates its state, emits an event or invokes an action. See [Automate with rules](../guides/things/domain-things/automate-with-rules.md).

**Shape graph**
: A set of SHACL constraints that a twin must satisfy, such as required properties or allowed values. See [Ontologies and shape graphs](./core-concepts.md#ontologies-and-shape-graphs).

**SHACL**
: Shapes Constraint Language, the W3C language for shape graphs. See [Validate with SHACL](../guides/semantics/validate-with-shacl.md).

**SPARQL**
: The W3C query language for knowledge graphs. You can use it to query twins. See [Query with SPARQL](../guides/semantics/query-with-sparql.md).

**State**
: The current values of a Thing's properties. OpenTwinsV2 stores every state change as a time series. See [Things](./core-concepts.md#things).

**Subscription**
: The declaration of an event that a Thing reacts to (`otv2:subscribedEvents`), optionally restricted to some sources. See [Behaviour](./core-concepts.md#behaviour).

**Thing**
: The digital representation of an entity, defined by a Thing Description and run as a virtual actor that keeps its state and runs its behaviour. See [Things](./core-concepts.md#things).

**Thing Description (TD)**
: The JSON-LD document, defined by the W3C Web of Things, that describes a Thing: its ID, its affordances, its links and, in OpenTwinsV2, its behaviour. See [Thing Description extension](../reference/thing-description-extension.md).

**Twin**
: A digital twin in OpenTwinsV2: a knowledge graph of Things, context nodes and their relationships. Each twin is also exposed as a Thing, so it can be part of other twins. See [Twins](./core-concepts.md#twins).

**Twin editor**
: The page of the Grafana app where you build a twin visually. See [Create a twin](../guides/twins/create-a-twin.mdx).

**Virtual actor**
: A Dapr programming model in which each Thing runs as an independent object that is activated when it receives a message. See [Architecture](./architecture.md).

**Web of Things (WoT)**
: The W3C set of standards for describing connected entities and their interactions. OpenTwinsV2 uses WoT Thing Descriptions to define Things.
