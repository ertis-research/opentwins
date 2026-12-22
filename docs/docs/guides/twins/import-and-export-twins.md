---
sidebar_position: 5
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import ScreenshotPlaceholder from '@site/src/components/ScreenshotPlaceholder';

# Import and export twins

This guide shows how to import a twin from a Turtle file and export twins in Turtle, JSON-LD or N-Quads.

<!-- REVIEW (import/export rewrite, Dec 2026): whole page. Check every statement against the new code: use cases, formats, labels, endpoints, status codes. -->

Use import and export to copy a twin to another OpenTwinsV2 deployment, to keep a backup before you [delete a twin](./delete-a-twin.md), or to edit a twin with RDF tools.

To import twins in the app, you need the Editor or Admin role in Grafana. See [Roles and permissions](../../overview/grafana-app-tour.md#roles-and-permissions). Any role can export them.

## Import a twin from Turtle

<!-- TODO (big, Dec 2026): import and export are being rewritten. Today they lose most of the graph, so do not document their output from the API. They will follow the RDF standards, and this page must then explain the namespaces and Turtle prefixes that OpenTwinsV2 defines (e.g. otv2:), how nodes, Things, context nodes, relationships and literals map to RDF, what the export contains (state included or not), and add a verified Turtle example. Listed in CLAUDE.md, section 6b. -->

<!-- PENDING (Dec 2026, import rewrite): every node whose ID is not a registered Thing becomes a context node. Documented as if released. -->

You can create a twin from a [Turtle](https://www.w3.org/TR/turtle/) (`.ttl`) file. When you import it, each node whose ID is a registered Thing becomes that Thing in the twin. Every other node becomes a [context node](./create-a-twin.mdx#add-a-context-node). Import does not create Things, so if a node must be a Thing, [create the Thing](../things/domain-things/create-a-thing.mdx) before you import the file.

<!-- REVIEW (import/export rewrite, Dec 2026): shape graph validation on import (shapeId) may change. -->

To validate the graph before the twin is created, choose a shape graph. If the graph does not conform to it, the twin is not created. See [Validate with SHACL](../semantics/validate-with-shacl.md).

<Tabs groupId="interface">
<TabItem value="ui" label="Grafana app" default>

<!-- REVIEW (import/export rewrite, Dec 2026): Import dialog: menu path, title, field labels (Twin ID, Shape Graph, File), button texts, error behaviour. -->

1. Go to [**Twins**](../../overview/grafana-app-tour.md#twins), select **Import** and then **Turtle (TTL)**.
2. In the **Import twin from Turtle (TTL)** dialog, fill in the fields:
   - **Twin ID**: the URN of the new twin. The `urn:` prefix is already filled in.
   - **Shape Graph**: optional. Keep **No validation**, or choose a shape graph to validate the graph against.
   - **File**: select **Select .ttl file** and choose the file.
3. Select **Import**.

If the import fails, the dialog shows the error and stays open, so you can fix the input and try again. When it succeeds, the app selects the new twin in the list.

<ScreenshotPlaceholder name="twins-import" alt="Import twin from Turtle (TTL) dialog">

- The **Import twin from Turtle (TTL)** dialog, opened from **Twins › Import › Turtle (TTL)**.
- **Twin ID** filled in with `urn:dev:plant:cooling-twin-copy`.
- **Shape Graph** open, with a shape graph in the list and **No validation** as the placeholder.
- **File** with a `.ttl` file selected, and the **Import** button enabled.

</ScreenshotPlaceholder>

</TabItem>
<TabItem value="api" label="REST API">

<!-- REVIEW (import/export rewrite, Dec 2026): import endpoint: path (/import/ttl), form field (twinFile), shapeId parameter, status codes. -->

<!-- REVIEW (import/export rewrite, Dec 2026): planned feature, being implemented. The import will also take the JSON-LD of the Thing that represents the twin, probably as a separate part of the request. Not in the code yet (ImportTTLTwin only takes twinFile and shapeId). When it is released, document it in both tabs (dialog field and request) with the exact names from the code. -->

Send the file as `multipart/form-data` in the `twinFile` field. The twin ID goes in the path, URL-encoded. To validate the graph, add `?shapeId=<shape graph ID>`. This example calls the Orchestration service through a port forward. See [Using the REST API](../../quickstart.mdx#definition) in the Quickstart.

```bash
curl -X POST "http://localhost:8080/twins/twins/urn%3Adev%3Aplant%3Acooling-twin-copy/import/ttl" \
  -F "twinFile=@cooling-twin.ttl"
```

The service returns `409` if a twin with this ID already exists.

</TabItem>
</Tabs>

## Export a twin

<!-- REVIEW (import/export rewrite, Dec 2026): export formats, and whether import will accept formats other than Turtle. -->

You can export a twin as **Turtle (TTL)**, **JSON-LD** or **N-Quads**. To save a twin and import it again later, export it as Turtle, because import only accepts Turtle files.

<!-- REVIEW (import/export rewrite, Dec 2026): what the export contains: nodes, relationships, context values, WoT links, Thing state, namespaces and prefixes. -->

The export contains the twin, its nodes and its relationships.

<Tabs groupId="interface">
<TabItem value="ui" label="Grafana app" default>

<!-- REVIEW (import/export rewrite, Dec 2026): Export menu labels and file names. -->

1. Go to **Twins** and select the twin.
2. In the toolbar, select **Export** and choose **Turtle (TTL)**, **JSON-LD** or **N-Quads**.

The browser downloads the file.

</TabItem>
<TabItem value="api" label="REST API">

<!-- REVIEW (import/export rewrite, Dec 2026): export endpoints: paths (/export/TTL, /export/JsonLd, /export/NQUADs, case-sensitive today) and status codes. -->

Send a `GET` request to the endpoint of the format. The twin ID goes in the path, URL-encoded.

```bash
# Turtle
curl -o cooling-twin.ttl "http://localhost:8080/twins/twins/urn%3Adev%3Aplant%3Acooling-twin/export/TTL"

# JSON-LD
curl -o cooling-twin.jsonld "http://localhost:8080/twins/twins/urn%3Adev%3Aplant%3Acooling-twin/export/JsonLd"

# N-Quads
curl -o cooling-twin.nq "http://localhost:8080/twins/twins/urn%3Adev%3Aplant%3Acooling-twin/export/NQUADs"
```

The service returns `404` if the twin does not exist.

</TabItem>
</Tabs>

<!-- REVIEW (import/export rewrite, Dec 2026): if import accepts JSON-LD after the rewrite, remove or change this note. -->

:::note

To create a twin from a JSON-LD file instead, send it to the REST API, as described in [Create a twin](./create-a-twin.mdx#create-the-twin).

:::

## Next steps

- [Explore a twin](./explore-a-twin.md): view the imported twin and its state.
- [Validate with SHACL](../semantics/validate-with-shacl.md): define shape graphs to validate twins on import.
- [Delete a twin](./delete-a-twin.md): remove a twin that you no longer need.
