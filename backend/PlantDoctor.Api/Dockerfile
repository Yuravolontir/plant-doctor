FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY PlantDoctor.Api.csproj ./
RUN dotnet restore PlantDoctor.Api.csproj
COPY . .
RUN dotnet publish PlantDoctor.Api.csproj -c Release -o /out --no-restore /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime
WORKDIR /app
ENV ASPNETCORE_URLS=http://0.0.0.0:10000 \
    ASPNETCORE_ENVIRONMENT=Production
EXPOSE 10000
COPY --from=build /out .
USER $APP_UID
ENTRYPOINT ["dotnet", "PlantDoctor.Api.dll"]
