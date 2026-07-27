using System.Text.Json.Serialization;

namespace AcdProject.Models.Dtos
{
    public class TemplateDetailDto
    {
        public int Id { get; set; }
        
        [JsonPropertyName("templateName")]
        public string? TemplateName { get; set; }
        
        [JsonPropertyName("layout")]
        public string? Layout { get; set; }
        
        [JsonPropertyName("createdAt")]
        public DateTime CreatedAt { get; set; }
        
        [JsonPropertyName("mapping")]
        public List<TemplateMachineDetailDto>? Mapping { get; set; }
    }

    public class TemplateMachineDetailDto
    {
        [JsonPropertyName("machineId")]
        public string? MachineId { get; set; }
        
        [JsonPropertyName("machineName")]
        public string? MachineName { get; set; }
        
        [JsonPropertyName("spId")]
        public string? SpId { get; set; }
        
        [JsonPropertyName("spName")]
        public string? SpName { get; set; }
        
        [JsonPropertyName("metrics")]
        public List<string>? Metrics { get; set; }
    }

    public class TemplateCreateDto
    {
        [JsonPropertyName("templateName")]
        public string? TemplateName { get; set; }
        
        [JsonPropertyName("layout")]
        public string? Layout { get; set; }
        
        [JsonPropertyName("mapping")]
        public List<TemplateMappingCreateDto>? Mapping { get; set; }
    }

    public class TemplateMappingCreateDto
    {
        [JsonPropertyName("machineId")]
        public string? MachineId { get; set; }
        
        [JsonPropertyName("spId")]
        public string? SpId { get; set; }
    }
}
