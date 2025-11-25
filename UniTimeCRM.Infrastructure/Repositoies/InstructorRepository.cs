using Microsoft.EntityFrameworkCore;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Repositoies
{
    public class InstructorRepository : BaseRepository<Instructor>, IInstructorRepository
    {
        public InstructorRepository(AppDbContext context) : base(context) { }

        public override async Task<IEnumerable<Instructor>> GetAllAsync()
        {
            return await _dbSet
                .Include(i => i.User)
                .ToListAsync();
        }

        public async Task<Instructor?> GetInstructorWithCoursesAsync(int id)
        {
            return await _dbSet
                .Include(i => i.Courses)
                .Include(i => i.User)
                .FirstOrDefaultAsync(i => i.Id == id);
        }
    }
}
