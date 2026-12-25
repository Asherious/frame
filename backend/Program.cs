using Microsoft.Extensions.FileProviders;
using Frame.Backend.Options;
using Frame.Backend.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.Configure<AppOptions>(builder.Configuration.GetSection("App"));
builder.Services.AddHttpClient();

builder.Services.AddSingleton<ScannerService>();
builder.Services.AddSingleton<MovieParserService>();
builder.Services.AddSingleton<TmdbService>();
builder.Services.AddSingleton<MovieCacheService>();
builder.Services.AddSingleton<MoviesService>();
builder.Services.AddHttpClient();
builder.Services.AddSingleton<LocalSubtitleService>();
builder.Services.AddSingleton<OpenSubtitlesService>();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins("http://localhost:4200", "http://localhost:3001")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
});

builder.Services.AddControllers();
builder.Services.AddSignalR();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var port = builder.Configuration["PORT"]
           ?? builder.Configuration["App:Port"]
           ?? "3001";
builder.WebHost.UseUrls($"http://localhost:{port}");

var app = builder.Build();

Console.WriteLine($"[App] Environment: {app.Environment.EnvironmentName}");
Console.WriteLine($"[App] Content Root: {AppContext.BaseDirectory}");

var controllerAssemblies = typeof(Program).Assembly.GetTypes()
    .Where(t => t.Name.EndsWith("Controller"))
    .ToList();
Console.WriteLine($"[App] Found {controllerAssemblies.Count} controllers: {string.Join(", ", controllerAssemblies.Select(t => t.FullName))}");

app.UseSwagger();
app.UseSwaggerUI();

app.UseCors();
app.UseRouting();

app.MapControllers();
app.MapHub<Frame.Backend.Hubs.PlayerHub>("/hubs/player");

var angularDist = Path.Combine(AppContext.BaseDirectory, "App_Angular", "browser");
if (Directory.Exists(angularDist))
{
    app.UseDefaultFiles(new DefaultFilesOptions
    {
        FileProvider = new PhysicalFileProvider(angularDist),
        DefaultFileNames = new List<string> { "index.html" }
    });

    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new PhysicalFileProvider(angularDist),
        RequestPath = ""
    });

    app.MapFallback("{*path:nonfile}", async context =>
    {
        context.Response.ContentType = "text/html";
        await context.Response.SendFileAsync(Path.Combine(angularDist, "index.html"));
    });
}
Console.WriteLine("[App] PlayerHub mapped");

app.Run();

public partial class Program { }
