using System.IO;
using System.Text.Json;
using AcdProject.Models.ViewModels;
using AcdProject.Services.Interfaces;
using Microsoft.AspNetCore.Hosting;

namespace AcdProject.Services
{
    public class AndonDataService : IAndonDataService
    {
        private readonly IWebHostEnvironment _env;

        public AndonDataService(IWebHostEnvironment env)
        {
            _env = env;
        }

        public AndonViewModel GetAndonData()
        {
            string filePath = Path.Combine(
                _env.ContentRootPath,
                "Data",
                "andonData.json"
            );
            
            if (!File.Exists(filePath))
            {
                return new AndonViewModel();
            }

            string jsonString = File.ReadAllText(filePath);
            var viewModel = JsonSerializer.Deserialize<AndonViewModel>(
                jsonString,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }
            );

            return viewModel ?? new AndonViewModel();
        }
    }
}
