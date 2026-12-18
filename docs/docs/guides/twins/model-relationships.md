---
sidebar_position: 3
---

import ScreenshotPlaceholder from '@site/src/components/ScreenshotPlaceholder';

# Model relationships

This guide explains the relationship types available in a twin and when to use each one.

A relationship connects two nodes of a [twin](../../overview/concepts.md#twins) and says how they are related. You create relationships in the twin editor, as described in [Create a twin](./create-a-twin.mdx), or in the JSON-LD graph of the twin.

## Relationship types

A twin supports three types of relationship:

| Type | Predicate | Meaning | Example |
|---|---|---|---|
| **Associative** | A name you choose, such as `feeds` | Two nodes are related, but neither contains the other. | A pump feeds a tank. |
| **Aggregation** | `otv2:hasPart` | One node groups others that can also exist on their own. | A fleet has cars. A car can leave the fleet and still be a car. |
| **Composition** | `otv2:hasChild` | One node is made of others that only make sense as part of it. | A press has its motor. The motor is described as a part of that press. |

The following example uses the three types. A production line is made of its presses (composition). A maintenance team groups the presses it looks after (aggregation). A conveyor feeds a press (associative).

```mermaid
flowchart LR
  line["Line 1"] -- "otv2:hasChild" --> press["Press 1"]
  team["Maintenance team A"] -- "otv2:hasPart" --> press
  conveyor["Conveyor 1"] -- "feeds" --> press
```

In JSON-LD, a relationship is a key of its source node. The value is the list of targets, each one in `{ "@id": ... }`:

```json
{
  "@graph": [
    { "@id": "urn:dev:plant:press-1" },
    {
      "@id": "urn:dev:plant:line-1",
      "otv2:hasChild": [{ "@id": "urn:dev:plant:press-1" }]
    },
    {
      "@id": "urn:dev:plant:maintenance-team-a",
      "otv2:hasPart": [{ "@id": "urn:dev:plant:press-1" }]
    },
    {
      "@id": "urn:dev:plant:conveyor-1",
      "feeds": [{ "@id": "urn:dev:plant:press-1" }]
    }
  ]
}
```

The target of a relationship must be a node of the same graph. Otherwise, the Twins service rejects the graph.

In the twin editor, you select the type in the **Relationship type** field of the **New relationship** dialog. For **Aggregation** and **Composition**, the name is fixed. For **Associative**, enter the name in **Relationship name**. Use a short verb in camel case, such as `feeds`, `monitors` or `locatedIn`, and write it from the point of view of the source node.

<!-- TODO: Exact match on otv2:hasChild / otv2:hasPart is a planned change (Dec 2026). Today ThingBuilder.MapRelToEdge matches substrings (child, parent, contains, part, component). Confirm with the user that the change is released. -->

The Twins service sets the type from the name of the relationship. Only the exact names `otv2:hasChild` and `otv2:hasPart` create a composition or an aggregation. Any other name, such as `containsSensor` or `partOf`, creates an associative relationship.

<ScreenshotPlaceholder name="twin-editor-relationship-kinds" alt="Twin editor canvas with the relationship types and their styles">

- The canvas of the twin editor with the example of this section: Line 1, Press 1, Maintenance team A and Conveyor 1.
- The three relationship types: `otv2:hasChild` from Line 1, `otv2:hasPart` from Maintenance team A, and `feeds` from Conveyor 1.
- If possible, also a saved WoT link (solid line with 🔗), a WoT link not saved yet (dashed line with 🔗) and an `@type` (dotted line), so the reader can recognise every edge style.

</ScreenshotPlaceholder>

## Bidirectional relationships

By default, a relationship goes in one direction: from the source node to the target node. A bidirectional relationship goes in both directions, and both nodes reference each other with the same name. For example, two tanks connected by a pipe are `connectedTo` each other.

Only associative relationships can be bidirectional. To create one in the twin editor, turn on **Bidirectional** in the **New relationship** dialog. In JSON-LD, write the same relationship in both nodes:

```json
{
  "@graph": [
    {
      "@id": "urn:dev:plant:tank-1",
      "connectedTo": [{ "@id": "urn:dev:plant:tank-2" }]
    },
    {
      "@id": "urn:dev:plant:tank-2",
      "connectedTo": [{ "@id": "urn:dev:plant:tank-1" }]
    }
  ]
}
```

The Twins service stores this pair as a single bidirectional relationship. It treats a relationship as bidirectional when the target node references the source node with the same name, in the graph or in a WoT link of the target Thing.

Use bidirectional relationships only for symmetric names, such as `connectedTo`, `adjacentTo` or `knows`. When each direction has its own meaning, such as `feeds` and `isFedBy`, create two one-way relationships with different names.

## Relationships and Web of Things links

<!-- TODO: Review this section when the backend changes on links arrive (Dec 2026). WoT links will be marked in the twin JSON-LD so they can be told apart from twin relationships. Update the comparison table, the JSON-LD examples in this page and in create-a-twin.mdx (Raw JSON tab), and the static/dynamic explanation. -->

A relationship can live in two places, and they behave differently:

| | Twin relationship | WoT link |
|---|---|---|
| **Where it is stored** | In the twin. | In the `links` of the Thing Description (TD) of the source Thing. |
| **What it describes** | The structure of the system as this twin sees it: context, or a scenario that is not real. | A relationship that exists in the real world now. |
| **When it changes** | Never. It is fixed when you create the twin. | Whenever the TD of the Thing changes. |
| **Where it appears** | Only in this twin. | In every twin that contains both Things. |

Twin relationships are **static**. They are part of the definition of the twin, so they stay the same for the life of the twin. Use them for facts that do not change, such as "Line 1 is in the Malaga plant", or to model a scenario, such as "what if this pump fed the other tank?".

[WoT links](https://www.w3.org/TR/wot-thing-description11/#link) are **dynamic**. They mirror the real world, which changes: a pallet moves to another conveyor, a tool is mounted on a different machine, a valve is switched to another tank. When the TD of a Thing gets a new link or loses one, every twin that contains the Thing shows the change at once, without editing the twins. The real world, through its Things, keeps the twins up to date.

For example, a forklift `carries` a pallet. When the forklift drops the pallet and picks up another one, an application updates the links of the forklift. All the twins that contain the forklift now show that it carries the new pallet.

Each link of a TD becomes a relationship in the twin: `rel` is the name of the relationship, and `href` is the ID of the target Thing. A link with the `rel` `otv2:hasPart` or `otv2:hasChild` becomes an aggregation or a composition.

```json
"links": [
  { "rel": "feeds", "href": "urn:dev:plant:tank-1" },
  { "rel": "otv2:hasPart", "href": "urn:dev:plant:valve-3" }
]
```

You can create WoT links in three ways:

- In the twin editor, turn on **Save as WoT link** in the **New relationship** dialog. This option is available only between two Things. The link is stored in the TD of the source Thing when you create the twin.
- In the TD, when you [create a Thing](../things/domain-things/create-a-thing.mdx) or edit it.
- With the REST API, through the Orchestration service (see [Using the REST API](../../quickstart.mdx#definition)). The body is a list of links:

  ```bash
  curl -X POST "http://localhost:8080/things/things/urn%3Adev%3Aplant%3Apump-1/links" \
    -H "Content-Type: application/json" \
    -d '[{ "rel": "feeds", "href": "urn:dev:plant:tank-1" }]'
  ```

When you add, change or remove a link in a TD, the Things service updates every twin that contains the Thing. To keep a link in step with the real world, update it from the application or the system that knows about the change, with this endpoint or the `PUT` and `DELETE` operations on `/things/things/{thingId}/links/{rel}/{href}`.

In the twin editor, the links that are already stored in a Thing appear on the canvas with a 🔗 icon, and you cannot remove them from the editor. To remove one, edit the Thing.

:::info

Relationships and links describe structure. They do not move data. If a Thing must update when the Things related to it change, those Things must emit events and the first Thing must subscribe to them. See [React to events](../things/domain-things/react-to-events.md) and [Link and compose Things](../things/domain-things/link-and-compose-things.md).

:::

## Choose the right relationship

Answer these questions in order:

1. **Is the relationship true in the real world, between two Things, and can it change?** Store it as a WoT link, so every twin sees it and follows its changes. If it is fixed, only makes sense for this twin, or one of the nodes is a context node, use a twin relationship.
2. **Does one node contain the other?** If not, use an **associative** relationship and give it a clear name.
3. **Can the contained node exist on its own?** If yes, use **aggregation** (`otv2:hasPart`). If it only makes sense as part of the container, use **composition** (`otv2:hasChild`).

The [three kinds of composition](../../overview/concepts.md) of OpenTwinsV2 map to the relationship types as follows:

| Composition | Relationship | Example |
|---|---|---|
| Vertical: the same system at different levels of detail | Composition or aggregation | An airport `otv2:hasChild` its terminals, and each terminal `otv2:hasChild` its gates. |
| Horizontal: different views of the same entity | No relationship needed: each view is its own twin, and the twins share the same Things | A maintenance twin and a fuel-efficiency twin both contain the Thing of one aircraft. |
| Transversal: independent systems that interact | Associative | A flight `departsFrom` one airport and `arrivesAt` another. |

Some more guidelines:

- Prefer composition when the parts are described only by their whole, such as the motor of a specific press. Prefer aggregation for groups that change over time, such as the machines of a maintenance team.
- A node can be part of several aggregations, but it should have only one composition parent.
- To say what kind of node something is, such as "Press 1 is a Press", do not use a relationship. Set its type instead. See [Create a twin](./create-a-twin.mdx#set-the-type-of-a-node), or use an ontology as described in [Create a twin from an ontology](./create-a-twin-from-an-ontology.md).

## Next steps

- [Create a twin](./create-a-twin.mdx): draw relationships in the twin editor.
- [Explore a twin](./explore-a-twin.md): view the relationships of a twin.
- [Query with SPARQL](../semantics/query-with-sparql.md): follow relationships in queries.
