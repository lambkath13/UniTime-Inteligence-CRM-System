using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;
using UniTimeCRM.Infrastructure.Repositoies;

namespace UniTimeCRM.Infrastructure.Repositories
{
    public class RoomRepository : BaseRepository<Room>, IRoomRepository
    {
        public RoomRepository(AppDbContext context) : base(context) { }

        public async Task<IEnumerable<Room>> GetAvailableRoomsAsync(DateTime day, TimeSpan start, TimeSpan end)
        {
            var startDateTime = day.Date.Add(start);
            var endDateTime = day.Date.Add(end);

            var occupiedRoomIds = await _context.Schedules
                .Where(s => s.StartTime.Date == day.Date &&
                           s.StartTime.TimeOfDay < end &&
                           s.EndTime.TimeOfDay > start)
                .Select(s => s.RoomId)
                .Distinct()
                .ToListAsync();

            return await _dbSet
                .Where(r => !occupiedRoomIds.Contains(r.Id))
                .ToListAsync();
        }
    }
}
