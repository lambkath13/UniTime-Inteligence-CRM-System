using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Repositoies
{
    public class UserRepository : BaseRepository<User>, IUserRepository
    {
        public UserRepository(AppDbContext context) : base(context) { }

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
        }

        public async Task<User?> GetFullProfileAsync(int id)
        {
            return await _context.Users
                .Include(u => u.StudentProfile)
                .Include(u => u.InstructorProfile)
                .Include(u => u.AdminProfile)
                .Include(u => u.Grades)
                .Include(u => u.Notifications)
                .FirstOrDefaultAsync(u => u.Id == id);
        }
        
        public async Task<bool> ExistsByEmailAsync(string email)
        {
            return await _context.Users.AnyAsync(u => u.Email == email);
        }
    }
}