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

                return spSonucu!;
            }
        }
    }
}
