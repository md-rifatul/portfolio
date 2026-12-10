using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Portfolio.Infrastructure.Migrations
{
    public partial class AddHomepageSettings : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Earlier API releases added these columns at startup without a migration.
            // Keep fresh installations and already-upgraded databases compatible.
            migrationBuilder.Sql("ALTER TABLE \"Projects\" ADD COLUMN IF NOT EXISTS \"ImageUrls\" text NOT NULL DEFAULT '[]';");
            migrationBuilder.Sql("ALTER TABLE \"BlogPosts\" ADD COLUMN IF NOT EXISTS \"ImageUrls\" text NOT NULL DEFAULT '[]';");

            migrationBuilder.CreateTable(
                name: "HomepageSettings",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false),
                    ConfigurationJson = table.Column<string>(type: "text", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HomepageSettings", x => x.Id);
                    table.CheckConstraint("CK_HomepageSettings_Singleton", "\"Id\" = 1");
                });
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "HomepageSettings");
            // Preserve existing media columns and data when rolling back settings.
        }
    }
}
