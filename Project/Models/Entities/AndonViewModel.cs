namespace AcdProject.Models.Entities
{
    public class AndonViewModel
    {
        public List<TemplateModel> Templates { get; set; }
        public List<ProcedureModel> Procedures { get; set; }

        // Önceki JSON'dan gelen makine listeniz vs.
        public List<MachineModel> Machines { get; set; }

        // YENİ: SP'den dönecek olan anlık makine durumu
        public MakineDurumuModel AnlikMakineDurumu { get; set; }
    }
}

