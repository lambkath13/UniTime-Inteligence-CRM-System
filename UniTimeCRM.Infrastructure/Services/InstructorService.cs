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

        public async Task<Instructor?> GetByIdAsync(int id) 
            => await _repo.GetInstructorWithCoursesAsync(id);

        public async Task<IEnumerable<Instructor>> GetAllAsync() 
            => await _repo.GetAllAsync();

        public async Task AddAsync(Instructor instructor)
        {
            await _repo.AddAsync(instructor);
            await _repo.SaveChangesAsync();
        }

        public async Task UpdateAsync(Instructor instructor)
        {
            await _repo.UpdateAsync(instructor);
            await _repo.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var instructor = await _repo.GetByIdAsync(id);
            if (instructor != null)
            {
                await _repo.DeleteAsync(instructor);
                await _repo.SaveChangesAsync();
            }
        }
    }
}
