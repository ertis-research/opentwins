# Orchestration service

## Kafka configuration

Each connection runs as a Benthos pod that sends its events to Kafka. These settings tell it where to send them:

| Key | Environment variable | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `Kafka:Brokers` | `Kafka__Brokers` | Yes | None | Comma-separated `host:port` list. Spaces and empty entries are ignored. |
| `Kafka:Topic` | `Kafka__Topic` | No | `opentwinsv2.events` | Topic that receives the events. |

Example:

```
Kafka__Brokers=opentwinsv2-redpanda.<namespace>.svc.cluster.local:9093
Kafka__Topic=opentwinsv2.events
```

- If `Kafka:Brokers` is missing or empty, the service stops at startup with an error.
- The connection pods must be able to reach the brokers, because they connect to Kafka directly. They run in the namespace set by `ConnectionNamespace`.
- The connection to Kafka uses no TLS and no authentication.
- If you change the topic, change it for the other OpenTwins services too.

For local development, copy `appsettings.Development.example.json` to `appsettings.Development.json` and adjust the values.

## Upgrading: recreate existing connections

The Kafka address is saved in a connection's ConfigMap when the connection is created. Changing the settings, or restarting a pod, does not update it.

After upgrading, or after changing either setting, delete each existing connection and create it again:

1. Save its Thing Description. It does not include the connection's username and password (`connectionUser` and `connectionPwd`).
2. Call `DELETE /connections/{thingId}`.
3. Call `PUT /connections/{thingId}` with the Thing Description, adding the username and password again if the connection uses them.
