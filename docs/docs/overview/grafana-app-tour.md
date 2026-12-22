---
sidebar_position: 4
title: Grafana app tour
---

import ThemedImage from '@theme/ThemedImage';

export const Screenshot = ({name, alt}) => (
  <ThemedImage
    className="app-screenshot"
    alt={alt}
    sources={{
      light: require('./img/app-' + name + '.png').default,
      dark: require('./img/app-' + name + '-dark.png').default,
    }}
  />
);

# Grafana app tour

This page gives a tour of the OpenTwinsV2 Grafana app, describing its navigation and the purpose of each page.

The Grafana app is the user interface of OpenTwinsV2. It runs inside Grafana, so you can use the app to manage your Things and twins, and Grafana dashboards to visualize their data. The deployment installs and configures the app for you.

## Navigation

The app has its own menu bar at the top of each page. It contains the following items:

| Item | Pages | Purpose |
|---|---|---|
| **Overview** | | See how twins, Things, connections and ontologies relate to each other. |
| **Twins** | | Create, explore, import and export twins. |
| **Things** | | Create, inspect and edit Things. |
| **Resources** | **Connections**, **Inference Pipelines**, **Models** | Manage the services that OpenTwinsV2 deploys for you. |
| **Semantics** | **Ontologies**, **Query** | Manage ontologies and query twins. |

**Resources** and **Semantics** are menus: select them to choose a page. When one of their pages is open, the menu shows both names, for example **Resources / Connections**. In this documentation, navigation paths use ›, for example **Resources › Connections**.

Select **OpenTwinsV2**, on the left of the menu bar, to return to the **Overview** page.

## Roles and permissions

What you can do in the app depends on your role in the Grafana organization. The app hides the actions that your role does not allow, and the platform rejects them if you try them in another way.

| Grafana role | What you can do |
|---|---|
| **Viewer** | Browse every page, explore twins and Things, export twins and ontologies, reload data and send test predictions with **Try it**. |
| **Editor** | Everything a Viewer can do, plus create, edit, import and delete twins, Things, connections, inference pipelines, ontologies and models. Run, pause and resume inference pipelines, train and deploy models, and run SPARQL queries in **Semantics › Query**. |
| **Admin** | Everything an Editor can do, plus change the configuration of the app. |

The `admin` user that the installation creates is an Admin. To give other users access, add them to the Grafana organization with the role they need. If a Viewer opens a page that creates or changes something, the app shows the notice **This action requires the Editor role**.

## Overview

The **Overview** page is a canvas that shows how the elements of the platform relate to each other. It starts empty, so you choose what to show:

- The **Twins** and **Ontologies** lists on the left, and the **Things** list on the right, list everything that exists in the platform. Select an item to add it to the canvas. In the **Things** list, you can filter by **All**, **Things** or **Connections**.
- The legend shows the kind of each node: **Twin**, **Thing**, **Connection**, **Context** or **Ontology**.
- Select a node to open its details. The details show the twins it belongs to, its outgoing and incoming relationships, and the related nodes that are not on the canvas yet. From there you can center the node, open its page in a new tab or remove it from the canvas.
- **Reload** refreshes the state of the Things on the canvas, once or at a regular interval. **Clear canvas** removes all nodes.

<Screenshot name="overview" alt="Overview page with a twin and its Things on the canvas" />

The canvas is read-only. To change an element, open its page.

## Twins

The **Twins** page lists your twins. Select a twin to see its knowledge graph. From the toolbar, you can:

<!-- PENDING FRONT-END (Dec 2026): Reload control on the Twins page not added yet. See CLAUDE.md, "Pending front-end changes". -->

- **Reload** to reload the twin and the state of its Things. By default, it reloads every 10 seconds.
- **View JSON-LD** to see the twin as JSON-LD and copy it.
<!-- REVIEW (import/export rewrite, Dec 2026): Export formats and labels. -->

- **Export** the twin as **Turtle (TTL)**, **JSON-LD** or **N-Quads**.
- **Delete twin**.

<Screenshot name="twins" alt="Twins page showing the knowledge graph of a twin" />

To create a twin, select **Add twin**. The twin editor opens, where you build the knowledge graph on a canvas:

- Choose **From scratch** to combine Things and context nodes, or **From ontology** to create instances of the classes of an ontology.
- In **From scratch** mode, add Things that already exist from the **Existing Things** list, or create a **New Thing** or a **Context node**. You can also right-click the canvas.
- Connect nodes by dragging from one node to another, or with **Add relationship...** in the node menu. A relationship can be associative, an aggregation or a composition, and you can save a relationship between two Things as a WoT link.
- Select **Create twin** when the graph is ready.

<!-- REVIEW (import/export rewrite, Dec 2026): Import menu and formats. -->

To import a twin from a Turtle file instead, select **Import › Turtle (TTL)**.

<Screenshot name="twin-editor" alt="Twin editor in From scratch mode" />

For more information, see [Create a twin](../guides/twins/create-a-twin.mdx) and [Explore a twin](../guides/twins/explore-a-twin.md).

## Things

The **Things** page shows your Things as cards. Use the search box to find a Thing, and select **Show resource things** to include connections and inference pipelines in the list. To delete several Things at once, select **Select Items**.

<Screenshot name="things" alt="Things page with the list of Things as cards" />

To create a Thing, select **Add thing**. You can describe the Thing with a form, step by step (**General**, **Properties**, **Events**, **Actions**, **Relations** and **Behaviour**), or write its Thing Description in the **JSON** editor. A preview shows the events the Thing listens to, its rules, the events it emits and the resulting Thing Description.

Select a Thing to open its details. The tabs on the left show each part of the Thing:

| Tab | Content |
|---|---|
| **Overview** | A graph of the Thing with its current state, the events it subscribes to, its rules and the related Things. You can also edit the subscriptions and rules from the graph: select **Save** to apply your changes or **Discard** to undo them. |
| **Properties** | The current state: the last value received for each property. |
| **Relations** | The WoT links to other Things. You can add, edit and delete them. |
| **Actions** | The actions that the Thing declares. |
| **Emitted events** | The events that the Thing can emit. |
| **Subscribed events** | The events that the Thing reacts to, and their sources. |
| **Rules & Logic** | The rules of the Thing. You can write them with a guided editor or as JSON. |
| **Raw JSON** | The Thing Description, in the OpenTwinsV2 format or in the standard W3C format. |

In the header of the details page, **Reload** reloads the Thing now, or at the interval that you choose. By default, it reloads every 10 seconds.

<Screenshot name="thing-details" alt="Details of a Thing, Overview tab" />

<Screenshot name="thing-rules" alt="Details of a Thing, Rules and Logic tab" />

For more information, see [Create a Thing](../guides/things/domain-things/create-a-thing.mdx) and [Automate with rules](../guides/things/domain-things/automate-with-rules.md).

## Resources

The **Resources** menu contains the services that OpenTwinsV2 deploys and manages for you.

### Connections

**Resources › Connections** lists your connections. To create one, select **Add connection**, choose the input (**MQTT broker**, **Kafka cluster** or **Other Benthos input**) and fill in the broker addresses, topics and authentication.

Each connection card shows the status of the pod that runs the connection: **Running**, **Starting**, **Failed**, **Stopped** or **Unknown**.

A connection is a resource Thing, so its details page has the same tabs as any other Thing. It also has a **Connection** tab, which shows the status of the pod and when it started, the **Configuration** of the connection, the **Details** of the pod (its name, namespace, ConfigMap and containers) and its **Activity**, the log of the pod. Like every details page, it has a **Reload** control in the header: select it to reload the page now, or choose how often it reloads by itself. By default, it reloads every 10 seconds.

<Screenshot name="connections" alt="Connections page with the list of connections" />

<!-- TODO: retake app-connection-details.png and app-connection-details-dark.png: the "Kubernetes Pod" tab is now the "Connection" tab (app f8356ba). -->

<Screenshot name="connection-details" alt="Details of a connection, Connection tab" />

For more information, see [How connections work](../guides/connections/how-connections-work.md).

### Inference Pipelines

**Resources › Inference Pipelines** lists your inference pipelines. To create one, select **Add pipeline**, then choose the schedule, the deployed model, the input Things and properties, the fixed values and the output events.

Each pipeline card shows whether the pipeline is **Active** or **Paused**.

The **Pipeline** tab of a pipeline shows its latest runs, the Things it reads from and the events it publishes. From there you can **Run now**, **Pause** or **Resume** the pipeline. In the header, **Reload** reloads the pipeline, and the icons edit, duplicate or delete it.

<Screenshot name="pipelines" alt="Inference Pipelines page with the list of pipelines" />

<Screenshot name="pipeline-details" alt="Details of an inference pipeline, Pipeline tab" />

For more information, see [Create an inference pipeline](../guides/inference-pipelines/create-an-inference-pipeline.md) and [Manage inference pipelines](../guides/inference-pipelines/manage-inference-pipelines.md).

### Models

The machine learning services are optional. If they are not installed, **Resources › Inference Pipelines** and **Resources › Models** show the notice **Machine Learning is not configured**. See [Machine learning](../installation/optional-components/machine-learning.md).

**Resources › Models** lists your machine learning models. To go there from the inference pipelines, select **Manage models**. To train a model, select **Add model**, upload a CSV file and choose which columns to use as inputs and which one to predict.

Select a model to follow its lifecycle: **Train**, **Version ready**, **Deploy** and **In service**. The tabs show the **Training job** and its logs, the **Version** parameters, the **Deployments** of the model and a **Try it** form to send test predictions.

<Screenshot name="models" alt="Models page showing a model and its lifecycle" />

For more information, see [Train a model](../guides/models/train-a-model.md) and [Deploy and test a model](../guides/models/deploy-and-test-a-model.md).

## Semantics

The **Semantics** menu contains the pages that work with ontologies and with the knowledge graphs of your twins.

### Ontologies

**Semantics › Ontologies** lists your ontologies. Select an ontology to see its classes and relationships as a graph. To add one, select **Import › Turtle (TTL)**. To download one, select **Export** and choose **Turtle (TTL)** or **JSON-LD**.

<!-- TODO: add the Ontologies screenshot (app-ontologies.png and app-ontologies-dark.png) once the dev instance has an ontology. -->

For more information, see [Manage ontologies](../guides/semantics/manage-ontologies.md).

### Query

**Semantics › Query** runs SPARQL queries on a twin or an ontology. Choose the structure (**Twin** or **Ontology**) and the element to query, then write the query:

- **Query builder** lets you build the query by choosing the variables, the `WHERE` statements and the `FILTER` statements.
- **Raw** lets you write the SPARQL query yourself.

Select **Run query** to see the results. Running queries requires the Editor role.

The app does not have a validation page yet. To validate twins against shape graphs, use the REST API. See [Validate with SHACL](../guides/semantics/validate-with-shacl.md).

<Screenshot name="query" alt="Query page with the SPARQL query builder" />

For more information, see [Query with SPARQL](../guides/semantics/query-with-sparql.md).
