using UniTime.Models;
using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.Interfaces
{
    public interface IDisciplineService
    {
        Task<IEnumerable<Discipline>> GetAllAsync();
        Task<Discipline?> GetByIdAsync(int id);
        Task<Discipline?> GetWithCoursesAsync(int id);
        Task AddAsync(Discipline discipline);
        Task UpdateAsync(Discipline discipline);
        Task DeleteAsync(int id);
    }
}
