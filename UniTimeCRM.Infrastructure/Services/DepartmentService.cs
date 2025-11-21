using UniTime.Models;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;

namespace UniTimeCRM.Infrastructure.Services
{
    public class DepartmentService : IDepartmentService
    {
        private readonly IDepartmentRepository _repo;

        public DepartmentService(IDepartmentRepository repo)
        {
            _repo = repo;
        }

        public Task<IEnumerable<Department>> GetAllAsync() =>
            _repo.GetAllAsync();

        public async Task<IEnumerable<Department>> GetByFacultyAsync(int facultyId) =>
            await _repo.GetByFacultyAsync(facultyId);

        public async Task AddAsync(Department department)
        {
            await _repo.AddAsync(department);
            await _repo.SaveChangesAsync();
        }

        public async Task UpdateAsync(Department department)
        {
            _repo.Update(department);
            await _repo.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var d = await _repo.GetByIdAsync(id);
            if (d != null) { _repo.Remove(d); await _repo.SaveChangesAsync(); }
        }
    }
}