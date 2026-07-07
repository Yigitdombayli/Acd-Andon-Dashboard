using System.Data;
using System.IO;
using System.Text.Json;
using AcdProject.Models.Entities;
using Dapper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace AcdProject.Project.Controllers
{
    public class HomeController : Controller
    {
        private readonly string _connectionString;

        public HomeController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection");
        }

        public IActionResult Index()
        {
            return RedirectToAction("DashboardaAktar");
        }

        public IActionResult DashboardaAktar()
        {
            return View();
        }

        public IActionResult SpTasarim()
        {
            string filePath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "Data",
                "andonData.json"
            );
            string jsonString = System.IO.File.ReadAllText(filePath);
            var viewModel = JsonSerializer.Deserialize<AndonViewModel>(
                jsonString,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }
            );
            return View(viewModel);
        }

        public IActionResult SablonTasarim()
        {
            string filePath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "Data",
                "andonData.json"
            );
            string jsonString = System.IO.File.ReadAllText(filePath);
            var viewModel = JsonSerializer.Deserialize<AndonViewModel>(
                jsonString,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }
            );
            return View(viewModel);
        }

        public IActionResult MakineSpEslesme()
        {
            string filePath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "Data",
                "andonData.json"
            );
            string jsonString = System.IO.File.ReadAllText(filePath);
            var viewModel = JsonSerializer.Deserialize<AndonViewModel>(
                jsonString,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }
            );
            return View(viewModel);
        }

        public IActionResult SablonKayit()
        {
            return View();
        }

        public IActionResult Dashboard()
        {
            return View();
        }

        [HttpGet]
        public async Task<IActionResult> MakineDurumGetirApi(string makineKodu)
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                var spSonucu = await connection.QueryFirstOrDefaultAsync<MakineDurumuModel>(
                    "Ctrl_FVPlascamDurus",
                    new { T_Adi = makineKodu },
                    commandType: CommandType.StoredProcedure
                );

                // View yerine saf JSON verisi dönüyoruz
                return Json(spSonucu);
            }
        }
    }
}
