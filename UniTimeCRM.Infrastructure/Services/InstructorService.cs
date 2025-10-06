using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;

namespace UniTimeCRM.Infrastructure.Services
{
    public class InstructorService : IInstructorService
    {
        private readonly IInstructorRepository _repo;

        public InstructorService(IInstructorRepository repo)
        {
            _repo = repo;
        }

        public async Task<Instructor?> GetByIdAsync(int id) => await _repo.GetInstructorWithCoursesAsync(id);
        public async Task<IEnumerable<Instructor>> GetAllAsync() => await _repo.GetAllAsync();
        public async Task AddAsync(Instructor instructor) { await _repo.AddAsync(instructor); await _repo.SaveChangesAsync(); }
        public async Task UpdateAsync(Instructor instructor) { _repo.Update(instructor); await _repo.SaveChangesAsync(); }
        public async Task DeleteAsync(int id)
        {
            var i = await _repo.GetByIdAsync(id);
            if (i != null) { _repo.Remove(i); await _repo.SaveChangesAsync(); }
        }
    }
}