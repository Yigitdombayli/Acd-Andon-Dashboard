using System.Data;
using AcdProject.Models.Entities;
using AcdProject.Services.Interfaces;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

namespace AcdProject.Services
{
    public class MachineService : IMachineService
    {
        private readonly string _connectionString;

        public MachineService(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection") ?? "";
        }

        public async Task<MakineDurumuModel> GetMakineDurumuAsync(string makineKodu)
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                var spSonucu = await connection.QueryFirstOrDefaultAsync<MakineDurumuModel>(
                    "Ctrl_FVPlascamDurus",
                    new { T_Adi = makineKodu },
                    commandType: CommandType.StoredProcedure
                );

                if (spSonucu == null)
                {
                    return new MakineDurumuModel
                    {
                        Equipment = makineKodu,
                        Value = "--",
                        BackColor = "000000",
                        ForeColor = "FFFFFF",
                        VHeader = "",
                        HHeader = "",
                        Product = "",
                        DurusAdi = "",
                        Kalip = ""
                    };
                }

                spSonucu.Value ??= "--";
                spSonucu.BackColor ??= "000000";
                spSonucu.ForeColor ??= "FFFFFF";
                spSonucu.VHeader ??= "";
                spSonucu.HHeader ??= "";
                spSonucu.Product ??= "";
                spSonucu.DurusAdi ??= "";
                spSonucu.Kalip ??= "";

                return spSonucu;
            }
        }
    }
}
