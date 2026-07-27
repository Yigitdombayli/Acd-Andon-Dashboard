using AcdProject.Models.Dtos;
using AcdProject.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace AcdProject.Controllers
{
    [Route("api/templates")]
    [ApiController]
    public class TemplateApiController : ControllerBase
    {
        private readonly ITemplateService _templateService;

        public TemplateApiController(ITemplateService templateService)
        {
            _templateService = templateService;
        }

        [HttpGet]
        public async Task<IActionResult> GetTemplates()
        {
            try
            {
                var templates = await _templateService.GetAllTemplatesAsync();
                return Ok(templates);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Şablonlar getirilirken bir hata oluştu.", details = ex.Message });
            }
        }

        [HttpPost]
        public async Task<IActionResult> CreateTemplate([FromBody] TemplateCreateDto templateDto)
        {
            try
            {
                if (string.IsNullOrEmpty(templateDto.TemplateName))
                {
                    return BadRequest(new { message = "Şablon adı boş olamaz." });
                }

                var newId = await _templateService.CreateTemplateAsync(templateDto);
                return CreatedAtAction(nameof(GetTemplates), new { id = newId }, new { id = newId, message = "Şablon başarıyla oluşturuldu." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Şablon oluşturulurken bir hata oluştu.", details = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTemplate(int id)
        {
            try
            {
                // To keep it simple, we can execute inline SQL here or add to service.
                // We'll execute inline for quick deletion since SP for delete wasn't created.
                using var connection = new Microsoft.Data.SqlClient.SqlConnection(
                    HttpContext.RequestServices.GetRequiredService<IConfiguration>().GetConnectionString("DefaultConnection")
                );
                var rows = await Dapper.SqlMapper.ExecuteAsync(connection, "DELETE FROM AndonTemplates WHERE Id = @Id", new { Id = id });
                if (rows > 0) return Ok(new { message = "Şablon silindi." });
                return NotFound(new { message = "Şablon bulunamadı." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Şablon silinirken bir hata oluştu.", details = ex.Message });
            }
        }
    }
}
