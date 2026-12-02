using System.Collections.Concurrent;
using Events.Services;
using Microsoft.Extensions.Options;
using OpenTwinsV2.Shared.Configuration;
using OpenTwinsV2.Shared.Models;

namespace Events.Handlers
{
    public class ActorEventRouter
    {
        private readonly ConcurrentDictionary<string, ActorEventQueue> _actorQueues = new();
        private readonly FastEventConfig _fastEventConfig;
        private readonly string _pubsubName;

        public ActorEventRouter(FastEventConfig fastEventConfig, IOptions<PubSubOptions> pubSubOptions)
        {
            _fastEventConfig = fastEventConfig;
            _pubsubName = pubSubOptions.Value.Name;
        }

        public async Task SendToActorAsync(string actorId, string actorType, MyCloudEvent<string> evt)
        {
            var queue = _actorQueues.GetOrAdd(actorId, id => new ActorEventQueue(id, actorType, _fastEventConfig, _pubsubName));
            await queue.EnqueueAsync(evt);
        }
    }
}