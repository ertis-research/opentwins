---
sidebar_position: 6
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Delete a twin

This guide shows how to delete a twin and what happens to its Things.

## What is deleted

When you delete a twin, OpenTwinsV2 deletes only the twin:

- **The twin and its graph** are deleted, including its relationships and the [Thing that represents the twin](../../overview/concepts.md).
- **Its Things are kept.** They stay registered, keep their state and their rules, and stay in the other twins that contain them. This includes the new Things that you created in the twin editor together with the twin. To delete a Thing, see [Manage Things](../things/domain-things/manage-things.md).
- **WoT links are kept,** because they are stored in the Thing Descriptions of the Things, not in the twin. See [Model relationships](./model-relationships.md#relationships-and-web-of-things-links).

<!-- REVIEW (import/export rewrite, Dec 2026): check that exporting and importing again restores the twin. -->

To delete a twin in the app, you need the Editor or Admin role in Grafana. See [Roles and permissions](../../overview/grafana-app-tour.md#roles-and-permissions).

You cannot undo the deletion. To keep a copy of the twin, export it first. See [Import and export twins](./import-and-export-twins.md).

## Delete the twin

<Tabs groupId="interface">
<TabItem value="ui" label="Grafana app" default>

1. Go to [**Twins**](../../overview/grafana-app-tour.md#twins) and select the twin.
2. In the toolbar, select **Delete twin**.
3. In the **Delete twin** dialog, select **Delete**.

</TabItem>
<TabItem value="api" label="REST API">

Send a `DELETE` request with the twin ID in the path, URL-encoded. This example calls the Orchestration service through a port forward. See [Using the REST API](../../quickstart.mdx#definition) in the Quickstart.

```bash
curl -X DELETE "http://localhost:8080/twins/twins/urn%3Adev%3Aplant%3Acooling-twin"
```

The service returns `204` when it deletes the twin, and `404` if the twin does not exist.

</TabItem>
</Tabs>
