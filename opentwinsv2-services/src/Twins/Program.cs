// dapr run --app-id twins-service --app-port 5013 --resources-path ./Infrastructure/DaprComponentsLocal -- dotnet run --urls=http://localhost:5013/
// dapr run --app-id things-service --app-port 5001 --resources-path ./Infrastructure/DaprComponentsLocal  -- dotnet run --urls=http://localhost:5001  
using System.Reflection;
using System.Text.Json;
using Dapr;
using Dapr.Messaging.PublishSubscribe;
using Dgraph4Net.ActiveRecords;
using OpenTwinsV2.Shared.Configuration;
using OpenTwinsV2.Shared.Models;
using OpenTwinsV2.Shared.Utilities;
using OpenTwinsV2.Twins.Handlers;
using OpenTwinsV2.Twins.Services;
using Twins.Services;

var builder = WebApplication.CreateBuilder(args);
//builder.Services.AddDaprPubSubClient();
builder.Services.AddDaprClient();     

builder.Services.Configure<PubSubOptions>(builder.Configuration.GetSection(PubSubOptions.SectionName));
builder.Services.Configure<StateStoreOptions>(builder.Configuration.GetSection(StateStoreOptions.SectionName));

builder.Services.AddScoped<IJsonNquadsConverter, JsonNquadsConverter>();
builder.Services.AddScoped<LinkEventsHandler>();
builder.Services.AddScoped<DGraphService>();
builder.Services.AddScoped<ThingsService>();
builder.Services.AddScoped<ExportService>();
builder.Services.AddScoped<StatusManager>();
builder.Services.AddScoped<ImportService>();
builder.Services.AddScoped<InstanciationService>();
builder.Services.AddControllers().AddDapr();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    var xmlFilename = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
    options.IncludeXmlComments(Path.Combine(AppContext.BaseDirectory, xmlFilename));
    options.OperationFilter<TwinsAPIExamples>();
});

var app = builder.Build();

app.UseDeveloperExceptionPage();
app.UseSwagger();
app.UseSwaggerUI();
app.UseCloudEvents();

app.MapControllers();
app.MapSubscribeHandler();
app.MapGet("/health", () => Results.Ok("Twins service is running"));

ClassMapping.Map();

await app.RunAsync();