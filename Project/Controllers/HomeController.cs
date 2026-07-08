using AcdProject.Models.ViewModels;
using AcdProject.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace AcdProject.Project.Controllers
{
    public class HomeController : Controller
    {
        private readonly IAndonDataService _andonDataService;
        private readonly IMachineService _machineService;

        public HomeController(IAndonDataService andonDataService, IMachineService machineService)
        {
            _andonDataService = andonDataService;
            _machineService = machineService;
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
            var viewModel = _andonDataService.GetAndonData();
            return View(viewModel);
        }

        public IActionResult SablonTasarim()
        {
            var viewModel = _andonDataService.GetAndonData();
            return View(viewModel);
        }

        public IActionResult MakineSpEslesme()
        {
            var viewModel = _andonDataService.GetAndonData();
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
            var spSonucu = await _machineService.GetMakineDurumuAsync(makineKodu);

            return Json(spSonucu);
        }
    }
}
