using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.Interfaces
{
    public interface IInstructorService
    {
        Task<Instructor?> GetByIdAsync(int id);
        Task<IEnumerable<Instructor>> GetAllAsync();
        Task AddAsync(Instructor instructor);
        Task UpdateAsync(Instructor instructor);
        Task DeleteAsync(int id);
    }
}