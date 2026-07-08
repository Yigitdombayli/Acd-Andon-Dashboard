public class MakineDurumuModel
{
    public string? Equipment { get; set; }
    public long? DD_KesinBaslangicKayitNo { get; set; } // Boş gelebilme ihtimaline karşı nullable (?) yapıyoruz
    public DateTime? ID_Zaman { get; set; }
    public string? VHeader { get; set; }
    public string? HHeader { get; set; }
    public string? Value { get; set; }
    public string? Product { get; set; }
    public string? DurusAdi { get; set; }
    public string? Kalip { get; set; }
    public string? BackColor { get; set; }
    public string? ForeColor { get; set; }
    public int? FlashTime { get; set; }
    public string? FlashColor { get; set; }
    public string? XAML { get; set; } // UI için dönen Grid yapısı
}
