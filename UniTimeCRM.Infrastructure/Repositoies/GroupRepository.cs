using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;
using UniTimeCRM.Infrastructure.Repositoies;

namespace UniTimeCRM.Infrastructure.Repositories
{
    public class GroupRepository : BaseRepository<Group>, IGroupRepository
    {
        public GroupRepository(AppDbContext context) : base(context) { }

        public override async Task<IEnumerable<Group>> GetAllAsync()
        {
            return await _dbSet
                .OrderBy(g => g.Year)
                .ThenBy(g => g.Name)
                .ToListAsync();
        }

        public async Task<IEnumerable<Group>> GetByYearAsync(int year)
        {
            return await _dbSet
                .Where(g => g.Year == year)
                .OrderBy(g => g.Name)
                .ToListAsync();
        }

        public async Task<Group?> GetWithStudentsAsync(int id)
        {
            return await _dbSet
                .Include(g => g.Students)
                .FirstOrDefaultAsync(g => g.Id == id);
        }
    }
}
