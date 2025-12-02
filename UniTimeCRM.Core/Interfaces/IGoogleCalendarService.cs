using UniTime.Models;
using UniTimeCRM.Core.Dto;

namespace UniTimeCRM.Core.Interfaces
{
    public interface IGoogleCalendarService
    {
        Task<string?> CreateEventAsync(GoogleScheduleDto dto, string accessToken);
        Task UpdateEventAsync(GoogleScheduleDto dto, string accessToken);
        Task DeleteEventAsync(string googleEventId, string accessToken);
        Task<List<Schedule>> ImportEventsAsync(string accessToken, DateTime start, DateTime end);
    }
}
