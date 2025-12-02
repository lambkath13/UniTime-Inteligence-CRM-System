using UniTime.Models;
using UniTimeCRM.Core.Dto;

namespace UniTimeCRM.Core.Interfaces
{
    public interface IScheduleService
    {
        // CRUD Operations
       Task<List<ScheduleListItemDto>> GetScheduleListByGroupAsync(int groupId);
        Task<List<ScheduleListItemDto>> GetAllSchedulesForListAsync();
        Task<Schedule?> GetScheduleByIdAsync(int id);
        Task<List<Schedule>> GetScheduleByGroupAsync(int groupId);
        Task<List<Schedule>> GetScheduleByInstructorAsync(int instructorId);
        Task<List<Schedule>> GetScheduleByCourseAsync(int courseId);
        Task<List<Schedule>> GetScheduleByDateRangeAsync(DateTime start, DateTime end);
        
        Task<Schedule> AddScheduleAsync(ScheduleDto dto);
        Task<Schedule> UpdateScheduleAsync(ScheduleDto dto);
        Task DeleteScheduleAsync(int id);

        // Conflict Checks
        Task<bool> HasRoomConflictAsync(int roomId, DateTime start, DateTime end, int? excludeScheduleId = null);
        Task<bool> HasInstructorConflictAsync(int instructorId, DateTime start, DateTime end, int? excludeScheduleId = null);

        // Google Calendar Integration
        Task<Schedule> SyncWithGoogleCalendarAsync(Schedule schedule, string accessToken);
        Task<List<Schedule>> ImportFromGoogleCalendarAsync(string accessToken, DateTime start, DateTime end);
        Task DeleteFromGoogleCalendarAsync(int scheduleId, string accessToken);
    }
}
