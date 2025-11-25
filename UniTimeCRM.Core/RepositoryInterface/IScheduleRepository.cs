using UniTime.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IScheduleRepository : IRepository<Schedule>
    {
        Task<IEnumerable<Schedule>> GetSchedulesByCourseAsync(int courseId);
        Task<IEnumerable<Schedule>> GetSchedulesByGroupAsync(int groupId);
        Task<IEnumerable<Schedule>> GetSchedulesByInstructorAsync(int instructorId);
        Task<IEnumerable<Schedule>> GetSchedulesByDateRangeAsync(DateTime start, DateTime end);
        Task<Schedule?> GetByGoogleEventIdAsync(string googleEventId);
        Task UpdateScheduleAsync(Schedule schedule);
    }
}
