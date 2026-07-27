using System.Data;
using System.Text.Json;
using AcdProject.Models.Dtos;
using AcdProject.Models.Entities;
using AcdProject.Services.Interfaces;
using Dapper;
using Microsoft.Data.SqlClient;

namespace AcdProject.Services
{
    public class TemplateService : ITemplateService
    {
        private readonly IConfiguration _configuration;
        private readonly IAndonDataService _andonDataService;

        public TemplateService(IConfiguration configuration, IAndonDataService andonDataService)
        {
            _configuration = configuration;
            _andonDataService = andonDataService;
        }

        private IDbConnection CreateConnection()
        {
            return new SqlConnection(_configuration.GetConnectionString("DefaultConnection"));
        }

        public async Task<IEnumerable<TemplateDetailDto>> GetAllTemplatesAsync()
        {
            using var connection = CreateConnection();
            
            // Query multiple result sets from the stored procedure
            using var multi = await connection.QueryMultipleAsync("sp_GetAndonTemplates", commandType: CommandType.StoredProcedure);
            
            var templates = (await multi.ReadAsync<TemplateDbModel>()).ToList();
            var mappings = (await multi.ReadAsync<TemplateMappingDbModel>()).ToList();
            
            // Read local andonData.json to enrich the data
            var andonData = _andonDataService.GetAndonData();
            
            var result = new List<TemplateDetailDto>();
            
            foreach (var template in templates)
            {
                var templateDto = new TemplateDetailDto
                {
                    Id = template.Id,
                    TemplateName = template.TemplateName,
                    Layout = template.Layout,
                    CreatedAt = template.CreatedAt,
                    Mapping = new List<TemplateMachineDetailDto>()
                };

                var templateMappings = mappings.Where(m => m.TemplateId == template.Id).ToList();
                
                foreach (var mapping in templateMappings)
                {
                    var machine = andonData?.Machines?.FirstOrDefault(m => m.Id == mapping.MachineId);
                    var procedure = andonData?.Procedures?.FirstOrDefault(p => p.Id == mapping.SpId);
                    
                    templateDto.Mapping.Add(new TemplateMachineDetailDto
                    {
                        MachineId = mapping.MachineId,
                        MachineName = machine?.Name ?? "Bilinmeyen Makine",
                        SpId = mapping.SpId,
                        SpName = procedure?.Name ?? "Bilinmeyen SP",
                        Metrics = procedure?.Metrics ?? new List<string>()
                    });
                }
                
                result.Add(templateDto);
            }
            
            return result;
        }

        public async Task<int> CreateTemplateAsync(TemplateCreateDto templateDto)
        {
            using var connection = (SqlConnection)CreateConnection();
            await connection.OpenAsync();
            using var transaction = connection.BeginTransaction();

            try
            {
                // 1. Ana şablonu tabloya ekle
                string insertTemplateSql = @"
                    INSERT INTO AndonTemplates (TemplateName, Layout, CreatedAt)
                    VALUES (@TemplateName, @Layout, GETDATE());
                    SELECT CAST(SCOPE_IDENTITY() as int);";

                var newTemplateId = await connection.ExecuteScalarAsync<int>(
                    insertTemplateSql, 
                    new { TemplateName = templateDto.TemplateName, Layout = templateDto.Layout },
                    transaction: transaction
                );

                // 2. Eşleşmeleri satır satır tabloya ekle (Dapper bunu otomatik döngüye sokar)
                if (templateDto.Mapping != null && templateDto.Mapping.Any())
                {
                    string insertMappingSql = @"
                        INSERT INTO AndonTemplateMappings (TemplateId, MachineId, SpId)
                        VALUES (@TemplateId, @MachineId, @SpId);";

                    var mappingParameters = templateDto.Mapping.Select(m => new
                    {
                        TemplateId = newTemplateId,
                        MachineId = m.MachineId,
                        SpId = m.SpId
                    }).ToList();

                    await connection.ExecuteAsync(insertMappingSql, mappingParameters, transaction: transaction);
                }

                transaction.Commit();
                return newTemplateId;
            }
            catch
            {
                transaction.Rollback();
                throw;
            }
        }
    }
}
