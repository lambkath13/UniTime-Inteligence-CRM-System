using Google.Apis.Auth.OAuth2;
using Google.Apis.Calendar.v3;
using Google.Apis.Calendar.v3.Data;
using Google.Apis.Services;
using Microsoft.Extensions.Configuration;
using UniTimeCRM.Core.Dto;

namespace UniTimeCRM.Infrastructure.Services
{
    public class GoogleCalendarService
    {
        private readonly IConfiguration _config;

        public GoogleCalendarService(IConfiguration config)
        {
            _config = config;
        }

        private CalendarService BuildService(string accessToken)
        {
            var initializer = new BaseClientService.Initializer
            {
                ApplicationName = _config["GoogleCalendar:ApplicationName"],
                HttpClientInitializer = GoogleCredential
                    .FromAccessToken(accessToken)
                    .CreateScoped(CalendarService.Scope.Calendar)
            };

            return new CalendarService(initializer);
        }

        public async Task<string> CreateOrUpdateEventAsync(GoogleScheduleDto dto, string accessToken)
        {
            var service = BuildService(accessToken);
            var calendarId = _config["GoogleCalendar:CalendarId"] ?? "primary";

            var ev = new Event
            {
                Summary = dto.Title,
                Description = dto.Description,
                Start = new EventDateTime
                {
                    DateTimeDateTimeOffset = new DateTimeOffset(dto.StartUtc, TimeSpan.Zero)
                },
                End = new EventDateTime
                {
                    DateTimeDateTimeOffset = new DateTimeOffset(dto.EndUtc, TimeSpan.Zero)
                }

            };

            Event result;
            if (string.IsNullOrEmpty(dto.GoogleCalendarEventId))
            {
                var insert = service.Events.Insert(ev, calendarId);
                result = await insert.ExecuteAsync();
            }
            else
            {
                var update = service.Events.Update(ev, calendarId, dto.GoogleCalendarEventId);
                result = await update.ExecuteAsync();
            }

            return result.Id;
        }

        public async Task DeleteEventAsync(string accessToken, string googleEventId)
        {
            var service = BuildService(accessToken);
            var calendarId = _config["GoogleCalendar:CalendarId"] ?? "primary";

            var delete = service.Events.Delete(calendarId, googleEventId);
            await delete.ExecuteAsync();
        }
    }
}
