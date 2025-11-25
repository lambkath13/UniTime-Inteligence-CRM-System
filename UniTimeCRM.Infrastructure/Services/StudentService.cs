using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;

namespace UniTimeCRM.Infrastructure.Services
{
    public class StudentService : IStudentService
    {
        private readonly IStudentRepository _repo;

        public StudentService(IStudentRepository repo)
        {
            _repo = repo;
        }

        public async Task<Student?> GetByIdAsync(int id) => await _repo.GetByIdAsync(id);
        public async Task<IEnumerable<Student>> GetAllAsync() => await _repo.GetAllAsync();
        public async Task<IEnumerable<Student>> GetByGroupAsync(string groupName) => await _repo.GetStudentsByGroupAsync(groupName);
        
        public async Task AddAsync(Student student) 
        { 
            await _repo.AddAsync(student); 
            await _repo.SaveChangesAsync(); 
        }
        
        public async Task UpdateAsync(Student student) 
        { 
            await _repo.UpdateAsync(student); 
            await _repo.SaveChangesAsync(); 
        }
        
        public async Task DeleteAsync(int id)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s != null) 
            { 
                await _repo.DeleteAsync(s); 
                await _repo.SaveChangesAsync(); 
            }
        }
    }
}
