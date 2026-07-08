using AcdProject.Models.Entities;

namespace AcdProject.Services.Interfaces
{
    public interface IMachineService
    {
        Task<MakineDurumuModel> GetMakineDurumuAsync(string makineKodu);
    }
}
