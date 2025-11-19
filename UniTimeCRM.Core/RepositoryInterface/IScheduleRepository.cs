using UniTime.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IScheduleRepository : IRepository<Schedule>
    {
        Task<IEnumerable<Schedule>> GetSchedulesByCourseAsync(int courseId);
        Task<IEnumerable<Schedule>> GetSchedulesByGroupAsync(int groupId);
        Task<IEnumerable<Schedule>> GetSchedulesByInstructorAsync(int instructorId);
    }
}