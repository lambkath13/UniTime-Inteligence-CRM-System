using UniTime.Models;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.RepositoryInterface;

namespace UniTimeCRM.Infrastructure.Services
{
    public class GroupService : IGroupService
    {
        private readonly IGroupRepository _repo;

        public GroupService(IGroupRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<Group>> GetAllAsync() => 
            await _repo.GetAllAsync();

        public async Task<Group?> GetByIdAsync(int id) => 
            await _repo.GetByIdAsync(id);

        public async Task<Group?> GetWithStudentsAsync(int id) => 
            await _repo.GetWithStudentsAsync(id);

        public async Task<IEnumerable<Group>> GetByYearAsync(int year) => 
            await _repo.GetByYearAsync(year);

        public async Task AddAsync(Group group)
        {
            await _repo.AddAsync(group);
            await _repo.SaveChangesAsync();
        }

        public async Task UpdateAsync(Group group)
        {
            await _repo.UpdateAsync(group);
            await _repo.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var group = await _repo.GetByIdAsync(id);
            if (group != null)
            {
                await _repo.DeleteAsync(group);
                await _repo.SaveChangesAsync();
            }
        }
    }
}
