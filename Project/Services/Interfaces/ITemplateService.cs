using AcdProject.Models.Dtos;

namespace AcdProject.Services.Interfaces
{
    public interface ITemplateService
    {
        Task<IEnumerable<TemplateDetailDto>> GetAllTemplatesAsync();
        Task<int> CreateTemplateAsync(TemplateCreateDto templateDto);
    }
}
