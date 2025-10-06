using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;
using System.IO;

namespace UniTimeCRM.Infrastructure.Data
{
    public class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
    {
        public AppDbContext CreateDbContext(string[] args)
        {
            // Получаем текущий каталог проекта (там, где выполняется команда dotnet ef)
            var basePath = Directory.GetCurrentDirectory();

            // Пытаемся найти appsettings.json
            var configPath = Path.Combine(basePath, "appsettings.json");
            if (!File.Exists(configPath))
            {
                // если выполняешь команду из Infrastructure — ищем appsettings в WebAPI
                configPath = Path.Combine(basePath, "../UniTime/appsettings.json");
            }

            var configuration = new ConfigurationBuilder()
                .SetBasePath(basePath)
                .AddJsonFile(configPath, optional: false, reloadOnChange: true)
                .Build();

            var connectionString = configuration.GetConnectionString("DefaultConnection");

            var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
            optionsBuilder.UseSqlServer(connectionString);

            return new AppDbContext(optionsBuilder.Options);
        }
    }
}