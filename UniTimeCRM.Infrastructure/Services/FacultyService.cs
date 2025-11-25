using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;

namespace UniTimeCRM.Infrastructure.Services
{
    public class FacultyService : IFacultyService
    {
        private readonly IFacultyRepository _repo;

        public FacultyService(IFacultyRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<Faculty>> GetAllAsync() => await _repo.GetAllAsync();
        public async Task<Faculty?> GetWithDepartmentsAsync(int id) => await _repo.GetWithDepartmentsAsync(id);
        
        public async Task AddAsync(Faculty faculty) 
        { 
            await _repo.AddAsync(faculty); 
            await _repo.SaveChangesAsync(); 
        }
        
        public async Task UpdateAsync(Faculty faculty) 
        { 
            await _repo.UpdateAsync(faculty); 
            await _repo.SaveChangesAsync(); 
        }
        
        public async Task DeleteAsync(int id)
        {
            var f = await _repo.GetByIdAsync(id);
            if (f != null) 
            { 
                await _repo.DeleteAsync(f); 
                await _repo.SaveChangesAsync(); 
            }
        }
    }
}
