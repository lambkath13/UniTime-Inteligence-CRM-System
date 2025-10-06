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

        public async Task<Discipline?> GetWithCoursesAsync(int id) => await _repo.GetWithCoursesAsync(id);
        public async Task<IEnumerable<Discipline>> GetAllAsync() => await _repo.GetAllAsync();
        public async Task AddAsync(Discipline discipline)
        {
            await _repo.AddAsync(discipline);
            await _repo.SaveChangesAsync();
        }
    }
}