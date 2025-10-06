using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Repositoies
{
    public class RoomRepository : BaseRepository<Room>, IRoomRepository
    {
        public RoomRepository(AppDbContext context) : base(context) { }

        public async Task<IEnumerable<Room>> GetAvailableRoomsAsync(DateTime day, TimeSpan start, TimeSpan end)
        {
            return await _context.Rooms
                .Include(r => r.Schedules)
                .Where(r => r.IsAvailable && !r.Schedules!
                    .Any(s => s.Day == day && 
                              ((s.Start <= start && s.End > start) ||
                               (s.Start < end && s.End >= end))))
                .ToListAsync();
        }
    }
}