using UniTime.Models;
using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.Interfaces
{
    public interface IFacultyService
    {
        Task<IEnumerable<Faculty>> GetAllAsync();
        Task<Faculty?> GetWithDepartmentsAsync(int id);
        Task AddAsync(Faculty faculty);
        Task UpdateAsync(Faculty faculty);
        Task DeleteAsync(int id);
    }
}