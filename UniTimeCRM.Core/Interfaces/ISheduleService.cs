using UniTime.Models;

namespace UniTimeCRM.Core.Interfaces
{
    public interface IScheduleService
    {
        Task<IEnumerable<Schedule>> GetScheduleByGroupAsync(int groupId);
        Task<IEnumerable<Schedule>> GetScheduleByInstructorAsync(int instructorId);
        Task AddScheduleAsync(Schedule schedule);
        Task DeleteScheduleAsync(int id);
    }
}