using OpenTwinsV2.Shared.Configuration;

namespace OpenTwinsV2.Orchestration.Configuration
{
    /// <summary>
    /// Kafka output used by the Benthos connections.
    /// </summary>
    public class KafkaOptions
    {
        public const string SectionName = "Kafka";

        private static readonly string DefaultTopic = new PubSubOptions().EventsTopic;
        private string _topic = DefaultTopic;

        /// <summary>Required. Comma-separated list of host:port addresses.</summary>
        public string Brokers { get; set; } = "";

        /// <summary>Optional. An empty value means the default topic.</summary>
        public string Topic
        {
            get => _topic;
            set => _topic = string.IsNullOrWhiteSpace(value) ? DefaultTopic : value.Trim();
        }

        public string[] GetBrokerList() =>
            (Brokers ?? "").Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
    }
}
