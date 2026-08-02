// Global usings (available to all files in this project)
global using Microsoft.AspNetCore.Mvc;
global using PlantDoctor.Models;
global using PlantDoctor.DTOs;
global using PlantDoctor.Data;
global using PlantDoctor.Services;

using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// On hosting providers there is no appsettings.Development.json, so secrets
// come from environment variables instead (e.g. ConnectionStrings__DefaultConnection).
builder.Configuration.AddEnvironmentVariables();

// Add services
// PropertyNamingPolicy = null makes JSON output use PascalCase (Token, User, Id)
// to match the frontend's expected format. Input stays case-insensitive.
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = null;
    });

// Database
builder.Services.AddDbContext<PlantDoctorDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// JWT Authentication
var jwtKey = builder.Configuration["Jwt:Key"];
var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new Microsoft.IdentityModel.Tokens.TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtKey))
        };
    });

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// HTTP Clients (typed clients get their own HttpClient instance)
builder.Services.AddHttpClient<PlantIdService>();
builder.Services.AddHttpClient<OpenAIFallbackService>();
builder.Services.AddHttpClient<INotificationService, NotificationService>();

// Application Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IPlantIdService>(sp =>
{
    var plantId = sp.GetRequiredService<PlantIdService>();
    var fallback = sp.GetRequiredService<OpenAIFallbackService>();
    var logger = sp.GetRequiredService<ILogger<PlantIdFallbackDecorator>>();
    return new PlantIdFallbackDecorator(plantId, fallback, logger);
});
builder.Services.AddScoped<ICloudinaryService, CloudinaryService>();
builder.Services.AddScoped<NotificationSchedulerService>();

// Background worker for sending due notifications
builder.Services.AddHostedService<NotificationBackgroundService>();

// Swagger/OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Plant Doctor API",
        Version = "v1",
        Description = "API for Plant Doctor - AI-powered plant care application"
    });

    // Add JWT authentication to Swagger
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// Configure middleware
// Enable Swagger in all environments (handy for testing on deployed backend too)
app.UseSwagger();
app.UseSwaggerUI();

app.UseCors("AllowAll");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
