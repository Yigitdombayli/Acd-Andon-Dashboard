namespace AcdProject.Models.Entities
{
    public class TemplateDbModel
    {
        public int Id { get; set; }
        public string? TemplateName { get; set; }
        public string? Layout { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class TemplateMappingDbModel
    {
        public int Id { get; set; }
        public int TemplateId { get; set; }
        public string? MachineId { get; set; }
        public string? SpId { get; set; }
    }
}
