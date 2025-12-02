using UniTime.Models;
using UniTimeCRM.Core.Dto;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Services
{
    public class ScheduleService : IScheduleService
    {
        private readonly IScheduleRepository _scheduleRepository;
        private readonly GoogleCalendarService _googleCalendarService;
        private readonly AppDbContext _context;

        public ScheduleService(
            IScheduleRepository scheduleRepository,
            GoogleCalendarService googleCalendarService,
            AppDbContext context)
        {
            _scheduleRepository = scheduleRepository;
            _googleCalendarService = googleCalendarService;
            _context = context;
        }

        public async Task<List<ScheduleListItemDto>> GetScheduleListByGroupAsync(int groupId)
        {
            var schedules = await _scheduleRepository.GetSchedulesByGroupAsync(groupId);
            return schedules.Select(MapToListItem).ToList();
        }

        public async Task<List<ScheduleListItemDto>> GetAllSchedulesForListAsync()
        {
            var schedules = await _scheduleRepository.GetAllAsync();
            return schedules.Select(MapToListItem).ToList();
        }

        public async Task<Schedule?> GetScheduleByIdAsync(int id)
        {
            return await _scheduleRepository.GetByIdAsync(id);
        }

        public async Task<List<Schedule>> GetScheduleByGroupAsync(int groupId)
        {
            var schedules = await _scheduleRepository.GetSchedulesByGroupAsync(groupId);
            return schedules.ToList();
        }

        public async Task<List<Schedule>> GetScheduleByInstructorAsync(int instructorId)
        {
            var schedules = await _scheduleRepository.GetSchedulesByInstructorAsync(instructorId);
            return schedules.ToList();
        }

        public async Task<List<Schedule>> GetScheduleByCourseAsync(int courseId)
        {
            var schedules = await _scheduleRepository.GetSchedulesByCourseAsync(courseId);
            return schedules.ToList();
        }

        public async Task<List<Schedule>> GetScheduleByDateRangeAsync(DateTime start, DateTime end)
        {
            var schedules = await _scheduleRepository.GetSchedulesByDateRangeAsync(start, end);
            return schedules.ToList();
        }

        // ---- DTO ----

        public async Task<Schedule> AddScheduleAsync(ScheduleDto dto)
        {
            var start = dto.Day.Date + dto.Start;
            var end   = dto.Day.Date + dto.End;

            var entity = new Schedule
            {
                StartTime    = start,
                EndTime      = end,
                RoomId       = dto.RoomId,
                CourseId     = dto.CourseId,
                GroupId      = dto.GroupId,
                InstructorId = dto.InstructorId
            };

            _context.Schedules.Add(entity);
            await _context.SaveChangesAsync();
            return entity;
        }

        public async Task<Schedule> UpdateScheduleAsync(ScheduleDto dto)
        {
            var entity = await _context.Schedules.FindAsync(dto.Id);
            if (entity == null)
                throw new InvalidOperationException("Schedule not found");

            var start = dto.Day.Date + dto.Start;
            var end   = dto.Day.Date + dto.End;

            entity.StartTime    = start;
            entity.EndTime      = end;
            entity.RoomId       = dto.RoomId;
            entity.CourseId     = dto.CourseId;
            entity.GroupId      = dto.GroupId;
            entity.InstructorId = dto.InstructorId;
            entity.UpdatedAt    = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return entity;
        }

        public async Task DeleteScheduleAsync(int id)
        {
            var schedule = await _scheduleRepository.GetByIdAsync(id);
            if (schedule != null)
            {
                schedule.IsDeleted = true;
                schedule.UpdatedAt = DateTime.UtcNow;
                await _scheduleRepository.UpdateScheduleAsync(schedule);
                await _scheduleRepository.SaveChangesAsync();
            }
        }

        // ---- Conflicts ----

        public async Task<bool> HasRoomConflictAsync(int roomId, DateTime start, DateTime end, int? excludeScheduleId = null)
        {
            var schedules = await _scheduleRepository.GetSchedulesByDateRangeAsync(start.AddHours(-2), end.AddHours(2));
            return schedules.Any(s =>
                s.RoomId == roomId &&
                s.Id != excludeScheduleId &&
                ((s.StartTime >= start && s.StartTime < end) ||
                 (s.EndTime > start && s.EndTime <= end) ||
                 (s.StartTime <= start && s.EndTime >= end)));
        }

        public async Task<bool> HasInstructorConflictAsync(int instructorId, DateTime start, DateTime end, int? excludeScheduleId = null)
        {
            var schedules = await _scheduleRepository.GetSchedulesByInstructorAsync(instructorId);
            return schedules.Any(s =>
                s.Id != excludeScheduleId &&
                ((s.StartTime >= start && s.StartTime < end) ||
                 (s.EndTime > start && s.EndTime <= end) ||
                 (s.StartTime <= start && s.EndTime >= end)));
        }

        // ---- Google ----

        private GoogleScheduleDto MapToGoogleDto(Schedule s)
        {
            return new GoogleScheduleDto
            {
                Id = s.Id,
                Title = $"{s.Course?.Name ?? "Class"} — {s.Room?.Name ?? "Room"}",
                Description = s.Group != null ? $"Group: {s.Group.Name}" : null,
                StartUtc = DateTime.SpecifyKind(s.StartTime, DateTimeKind.Utc),
                EndUtc   = DateTime.SpecifyKind(s.EndTime, DateTimeKind.Utc),
                RoomId   = s.RoomId,
                CourseId = s.CourseId,
                GroupId  = s.GroupId,
                GoogleCalendarEventId = s.GoogleCalendarEventId
            };
        }

        public async Task<Schedule> SyncWithGoogleCalendarAsync(Schedule schedule, string accessToken)
        {
            var full = await _scheduleRepository.GetByIdAsync(schedule.Id) ?? schedule;

            var dto = MapToGoogleDto(full);
            var eventId = await _googleCalendarService.CreateOrUpdateEventAsync(dto, accessToken);

            full.GoogleCalendarEventId = eventId;
            full.UpdatedAt = DateTime.UtcNow;

            await _scheduleRepository.UpdateScheduleAsync(full);
            await _scheduleRepository.SaveChangesAsync();

            return full;
        }

        public async Task<List<Schedule>> ImportFromGoogleCalendarAsync(string accessToken, DateTime start, DateTime end)
        {
            await Task.CompletedTask;
            return new List<Schedule>();
        }

        public async Task DeleteFromGoogleCalendarAsync(int scheduleId, string accessToken)
        {
            var schedule = await _scheduleRepository.GetByIdAsync(scheduleId);
            if (schedule == null || string.IsNullOrEmpty(schedule.GoogleCalendarEventId))
                return;

            await _googleCalendarService.DeleteEventAsync(accessToken, schedule.GoogleCalendarEventId);

            schedule.GoogleCalendarEventId = null;
            schedule.UpdatedAt = DateTime.UtcNow;

            await _scheduleRepository.UpdateScheduleAsync(schedule);
            await _scheduleRepository.SaveChangesAsync();
        }

        private static ScheduleListItemDto MapToListItem(Schedule s)
        {
            return new ScheduleListItemDto
            {
                Id        = s.Id,
                CourseName = s.Course?.Name ?? "",
                RoomName   = s.Room?.Name ?? "",
                GroupName  = s.Group?.Name,
                StartTime  = s.StartTime,
                EndTime    = s.EndTime,
                Day        = s.StartTime.ToString("ddd"),
                Type       = s.Type.ToString().ToLower()
            };
        }
    }
}
