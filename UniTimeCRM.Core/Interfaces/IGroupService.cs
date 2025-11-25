using UniTime.Models;

namespace UniTimeCRM.Core.Interfaces
{
    public interface IGroupService
    {
        Task<IEnumerable<Group>> GetAllAsync();
        Task<Group?> GetByIdAsync(int id);
        Task<Group?> GetWithStudentsAsync(int id);
        Task<IEnumerable<Group>> GetByYearAsync(int year);
        Task AddAsync(Group group);
        Task UpdateAsync(Group group);
        Task DeleteAsync(int id);
    }
}
