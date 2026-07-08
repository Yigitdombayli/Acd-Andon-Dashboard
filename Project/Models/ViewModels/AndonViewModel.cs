using AcdProject.Models.Entities;

namespace AcdProject.Models.ViewModels
{
    public class AndonViewModel
    {
        public List<TemplateModel>? Templates { get; set; }
        public List<ProcedureModel>? Procedures { get; set; }
        public List<MachineModel>? Machines { get; set; }
        public MakineDurumuModel? AnlikMakineDurumu { get; set; }
    }
}

