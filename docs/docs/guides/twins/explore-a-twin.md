---
sidebar_position: 4
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import ScreenshotPlaceholder from '@site/src/components/ScreenshotPlaceholder';

# Explore a twin

This guide shows how to inspect a twin and its current state, and how to explore relationships in the Overview canvas.

The Grafana app has two places to explore twins:

- The [**Twins**](../../overview/grafana-app-tour.md#twins) page shows one twin: its nodes, their types, their relationships and its current state. Use it to inspect a twin.
- The [**Overview**](../../overview/grafana-app-tour.md#overview) page is a canvas where you combine several twins, Things and ontologies. Use it to see how they relate to each other: the Things that twins share, the twins nested inside other twins, and the links and event subscriptions between Things.

The examples use the twin `urn:dev:plant:cooling-twin` from [Create a twin](./create-a-twin.mdx).

## View a twin

<!-- PENDING FRONT-END (Julia, Dec 2026): the Twins page UI will be redesigned to work exactly like the Overview canvas, without nested twins, and with a Reload / auto-refresh control (RefreshPicker "Reload", default 10s, like the Thing details page). This section describes that new UI. Today the Twins page uses the old knowledge graph viewer (components/Graph/knowledgeGraph: Show children, legend tabs Types/Relations, all nodes shown up to 10 nodes, then up to 30 roots). When the new UI is released, check every label and default in pages/twins/list/ and update this section and overview/grafana-app-tour.md. Listed in CLAUDE.md, section 6b. -->

1. Go to **Twins**. The list on the left shows your twins. Type in the search box to filter them.
2. Select a twin. Its graph opens on the canvas on the right.

The canvas shows the twin as a box with its Things and context nodes inside, and the relationships between them. It also shows the current state of the twin, with the current value of the properties on each Thing card. It reloads the twin and its state every 10 seconds by default.

Select a node to open its details:

- Its kind, its types, its ID and its description.
- **Member of**: the twins that contain it. A Thing can be part of several twins.
- **Relations (Out)** and **Relations (In)**: the relationships that leave and reach the node, grouped by name. Select a node to go to it.

From the details, select **Center in view** to center the canvas on the node, or **Open thing** to open the page of the Thing in a new tab. To arrange the nodes again, select **Relayout** in the canvas controls.

<!-- REVIEW (import/export rewrite, Dec 2026): Export button: formats and labels. -->

The toolbar above the canvas has these buttons:

- **Reload** reloads the twin and its state now. Open its menu to change how often it reloads by itself, from 5 seconds to 5 minutes, or to turn it off.
- **View JSON-LD** opens the twin as JSON-LD. You can copy it from there.
- **Export** downloads the twin as **Turtle (TTL)**, **JSON-LD** or **N-Quads**. See [Import and export twins](./import-and-export-twins.md).
- **Delete twin** deletes the twin. See [Delete a twin](./delete-a-twin.md).

<ScreenshotPlaceholder name="twins-canvas" alt="Twins page with the graph of a twin and the details of a Thing">

- The **Twins** page with `urn:dev:plant:cooling-twin` selected in the list.
- The canvas with the twin box: Cooling loop, Pump 1 and Tank 1, their relationships, and the current state of the twin (for example `level` of Tank 1).
- The details of Pump 1 open on the right: **Member of**, and **Relations (Out)** with `feeds` to Tank 1.
- **Reload** with its default interval, 10s.

</ScreenshotPlaceholder>

## Inspect the state of the twin

The state of a twin is the current state of its Things, that is, the values of their properties. You can read it in the app or with the REST API.

<Tabs groupId="interface">
<TabItem value="ui" label="Grafana app" default>

- To see the state of the twin, go to **Twins** and select the twin. See [View a twin](#view-a-twin).
- To look at one of its Things in detail, select the Thing on the canvas and then **Open thing** in its details. You can also go to [**Things**](../../overview/grafana-app-tour.md#things) and select it. See [Manage Things](../things/domain-things/manage-things.md).

</TabItem>
<TabItem value="api" label="REST API">

These examples call the Orchestration service through a port forward. See [Using the REST API](../../quickstart.mdx#definition) in the Quickstart. URL-encode the IDs in the path.

<!-- REVIEW (import/export rewrite, Dec 2026): this relies on the JSON-LD export including the Thing state (ExportService.cs today). Check it after the rewrite, or use another endpoint. -->

Get the twin with its current state. The JSON-LD export of a twin includes the current value of the properties of each Thing:

```bash
curl "http://localhost:8080/twins/twins/urn%3Adev%3Aplant%3Acooling-twin/export/jsonld"
```

List the Things of the twin:

```bash
curl "http://localhost:8080/twins/twins/urn%3Adev%3Aplant%3Acooling-twin/things"
```

Get the current state of one Thing of the twin:

```bash
curl "http://localhost:8080/twins/twins/urn%3Adev%3Aplant%3Acooling-twin/things/urn%3Adev%3Aplant%3Atank-1/state"
```

Get the Thing Description of one Thing of the twin:

```bash
curl "http://localhost:8080/twins/twins/urn%3Adev%3Aplant%3Acooling-twin/things/urn%3Adev%3Aplant%3Atank-1"
```

The last two requests return `404` if the twin does not exist or the Thing is not part of it.

</TabItem>
</Tabs>

The state shows the latest value of each property. To see how the state changes over time, store them as a time series and plot them in Grafana. See [Visualize Thing data](../dashboards/visualize-thing-data.md).

## Explore relationships in the Overview canvas

The **Overview** page shows how twins, Things and ontologies relate to each other. The **Twins** page shows one twin at a time; in the **Overview** canvas, you put several elements together and see what connects them. It starts empty, so you choose what to show.

1. Go to **Overview**.
2. Add elements to the canvas. On the left, select a twin in the **Twins** list or an ontology in the **Ontologies** list. On the right, select Things in the **Things** list. Filter that list with **All**, **Things** or **Connections**.
3. Select a node to open its details.

The legend at the top shows the kind of each node: **Twin**, **Thing**, **Connection**, **Context** or **Ontology**. The canvas shows what the **Twins** page cannot:

- **Several twins at once.** Each twin is a box with its Things and context nodes inside. A Thing that belongs to several twins appears in each box. Select or point to it to see the line that joins its copies.
- **Nested twins.** A twin can be part of another twin, because each twin is also exposed as a Thing (see [Concepts](../../overview/concepts.md)). The canvas draws a nested twin as a box inside the box of its parent. When the box of a twin is drawn apart, for example because it has several parents, the parent shows a reference card instead; select the button on the card to center the view on the box.
- **Elements from outside a twin.** You can add Things and ontologies that are not part of any twin on the canvas, and see how they relate to the twins: the WoT links between Things, and the events that a Thing subscribes to, such as the connection that feeds it. See [Model relationships](./model-relationships.md) and [React to events](../things/domain-things/react-to-events.md).

The details of a node are the same as on the [Twins page](#view-a-twin). They also list the related nodes that are not on the canvas yet, so you can add them, and they let you open the page of a twin or a connection (**Open twin**, **Open connection**).

The Thing nodes show the current state of their properties. The canvas reloads it every 5 seconds by default. To reload it now, select **Reload**. To change the interval, open its menu and choose a value from 5 seconds to 5 minutes, or turn it off. **Relayout** arranges the nodes again, and **Clear canvas** removes all of them. To remove one element, select **Remove from canvas** next to it in the lists.

The canvas is read-only. To change an element, open its page.

<ScreenshotPlaceholder name="overview-twins" alt="Overview canvas with nested twins, a shared Thing and an event subscription">

- The **Overview** page with two twins added from the **Twins** list: a plant twin, and `urn:dev:plant:cooling-twin` nested inside it as a box.
- A Thing shared by two twins, with the line that joins its copies visible (Thing selected or under the pointer).
- The connection that feeds Pump 1, added from the **Things** list (filter **Connections**), with its subscription edge to Pump 1.
- The details of Pump 1 open: **Member of** with the twins that contain it, and its relationships.
- **Reload** with its default interval, 5s.

</ScreenshotPlaceholder>

## Next steps

- [Import and export twins](./import-and-export-twins.md): save a twin to a file or load one.
- [Query with SPARQL](../semantics/query-with-sparql.md): ask questions about the graph of a twin.
- [Visualize Thing data](../dashboards/visualize-thing-data.md): build dashboards with the history of the Things.
