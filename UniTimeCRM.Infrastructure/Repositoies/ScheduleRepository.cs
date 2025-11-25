using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;
using UniTimeCRM.Infrastructure.Repositoies;

namespace UniTimeCRM.Infrastructure.Repositories
{
    public class ScheduleRepository : BaseRepository<Schedule>, IScheduleRepository
    {
        public ScheduleRepository(AppDbContext context) : base(context) { }

        public new async Task<IEnumerable<Schedule>> GetAllAsync()
        {
            return await _context.Schedules
                .Where(s => !s.IsDeleted)
                .Include(s => s.Course)
                .Include(s => s.Group)
                .Include(s => s.Room)
                .Include(s => s.Instructor)
                    .ThenInclude(i => i.User)
                .OrderBy(s => s.StartTime)
                .ToListAsync();
        }

        public async Task<IEnumerable<Schedule>> GetSchedulesByCourseAsync(int courseId)
        {
            return await _context.Schedules
                .Where(s => s.CourseId == courseId && !s.IsDeleted)
                .Include(s => s.Group)
                .Include(s => s.Room)
                .Include(s => s.Instructor)
                .OrderBy(s => s.StartTime)
                .ToListAsync();
        }

        public async Task<IEnumerable<Schedule>> GetSchedulesByGroupAsync(int groupId)
        {
            return await _context.Schedules
                .Where(s => s.GroupId == groupId && !s.IsDeleted)
                .Include(s => s.Course)
                .Include(s => s.Room)
                .Include(s => s.Instructor)
                .OrderBy(s => s.StartTime)
                .ToListAsync();
        }

        public async Task<IEnumerable<Schedule>> GetSchedulesByInstructorAsync(int instructorId)
        {
            return await _context.Schedules
                .Where(s => s.InstructorId == instructorId && !s.IsDeleted)
                .Include(s => s.Course)
                .Include(s => s.Group)
                .Include(s => s.Room)
                .OrderBy(s => s.StartTime)
                .ToListAsync();
        }

        // ✅ Получить расписание за период
        public async Task<IEnumerable<Schedule>> GetSchedulesByDateRangeAsync(DateTime start, DateTime end)
        {
            return await _context.Schedules
                .Where(s => !s.IsDeleted && s.StartTime >= start && s.StartTime <= end)
                .Include(s => s.Course)
                .Include(s => s.Group)
                .Include(s => s.Room)
                .Include(s => s.Instructor)
                .OrderBy(s => s.StartTime)
                .ToListAsync();
        }

        // ✅ Получить по Google Calendar Event ID
        public async Task<Schedule?> GetByGoogleEventIdAsync(string googleEventId)
        {
            return await _context.Schedules
                .Include(s => s.Course)
                .Include(s => s.Group)
                .Include(s => s.Room)
                .Include(s => s.Instructor)
                .FirstOrDefaultAsync(s => s.GoogleCalendarEventId == googleEventId && !s.IsDeleted);
        }

        public async Task UpdateScheduleAsync(Schedule schedule)
        {
            _context.Schedules.Update(schedule);
            await _context.SaveChangesAsync();
        }
    }
}
