using UniTime.Models;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;

namespace UniTimeCRM.Infrastructure.Services
{
    public class DisciplineService : IDisciplineService
    {
        private readonly IDisciplineRepository _repo;

        public DisciplineService(IDisciplineRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<Discipline>> GetAllAsync() => 
            await _repo.GetAllAsync();

        public async Task<Discipline?> GetByIdAsync(int id) => 
            await _repo.GetByIdAsync(id);

        public async Task<Discipline?> GetWithCoursesAsync(int id) => 
            await _repo.GetWithCoursesAsync(id);

        public async Task AddAsync(Discipline discipline)
        {
            await _repo.AddAsync(discipline);
            await _repo.SaveChangesAsync();
        }

        public async Task UpdateAsync(Discipline discipline)
        {
            await _repo.UpdateAsync(discipline);
            await _repo.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var discipline = await _repo.GetByIdAsync(id);
            if (discipline != null)
            {
                await _repo.DeleteAsync(discipline);
                await _repo.SaveChangesAsync();
            }
        }
    }
}
