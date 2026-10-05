using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace PlantDoctor.Api.Migrations
{
    /// <inheritdoc />
    public partial class PortfolioFeatures : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Notifications_Plants_PlantId1",
                table: "Notifications");

            migrationBuilder.DropIndex(
                name: "IX_Notifications_PlantId1",
                table: "Notifications");

            migrationBuilder.DropColumn(
                name: "PlantId1",
                table: "Notifications");

            migrationBuilder.AddColumn<string>(
                name: "CommonName",
                table: "Plants",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Description",
                table: "Plants",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "IdentificationConfidence",
                table: "Plants",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "LightTips",
                table: "Plants",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Room",
                table: "Plants",
                type: "character varying(50)",
                maxLength: 50,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SoilTips",
                table: "Plants",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Toxicity",
                table: "Plants",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "WateringTips",
                table: "Plants",
                type: "text",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "HealthChecks",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    PlantId = table.Column<int>(type: "integer", nullable: false),
                    PhotoUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    IsHealthy = table.Column<bool>(type: "boolean", nullable: false),
                    HealthProbability = table.Column<double>(type: "double precision", nullable: false),
                    IssuesJson = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HealthChecks", x => x.Id);
                    table.ForeignKey(
                        name: "FK_HealthChecks_Plants_PlantId",
                        column: x => x.PlantId,
                        principalTable: "Plants",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PlantPhotos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    PlantId = table.Column<int>(type: "integer", nullable: false),
                    PhotoUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    Note = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    TakenAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PlantPhotos", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PlantPhotos_Plants_PlantId",
                        column: x => x.PlantId,
                        principalTable: "Plants",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_HealthChecks_PlantId",
                table: "HealthChecks",
                column: "PlantId");

            migrationBuilder.CreateIndex(
                name: "IX_PlantPhotos_PlantId",
                table: "PlantPhotos",
                column: "PlantId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "HealthChecks");

            migrationBuilder.DropTable(
                name: "PlantPhotos");

            migrationBuilder.DropColumn(
                name: "CommonName",
                table: "Plants");

            migrationBuilder.DropColumn(
                name: "Description",
                table: "Plants");

            migrationBuilder.DropColumn(
                name: "IdentificationConfidence",
                table: "Plants");

            migrationBuilder.DropColumn(
                name: "LightTips",
                table: "Plants");

            migrationBuilder.DropColumn(
                name: "Room",
                table: "Plants");

            migrationBuilder.DropColumn(
                name: "SoilTips",
                table: "Plants");

            migrationBuilder.DropColumn(
                name: "Toxicity",
                table: "Plants");

            migrationBuilder.DropColumn(
                name: "WateringTips",
                table: "Plants");

            migrationBuilder.AddColumn<int>(
                name: "PlantId1",
                table: "Notifications",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_PlantId1",
                table: "Notifications",
                column: "PlantId1");

            migrationBuilder.AddForeignKey(
                name: "FK_Notifications_Plants_PlantId1",
                table: "Notifications",
                column: "PlantId1",
                principalTable: "Plants",
                principalColumn: "Id");
        }
    }
}
