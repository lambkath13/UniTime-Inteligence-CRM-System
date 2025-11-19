using UniTime.Models;
using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.Interfaces
{
    public interface IDisciplineService
    {
        Task<Discipline?> GetWithCoursesAsync(int id);
        Task AddAsync(Discipline discipline);
        Task<IEnumerable<Discipline>> GetAllAsync();
    }
}