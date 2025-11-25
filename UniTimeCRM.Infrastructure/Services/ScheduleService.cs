using UniTime.Models;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.RepositoryInterface;

namespace UniTimeCRM.Infrastructure.Services
{
    public class ScheduleService : IScheduleService
    {
        private readonly IScheduleRepository _scheduleRepository;

        public ScheduleService(IScheduleRepository scheduleRepository)
        {
            _scheduleRepository = scheduleRepository;
        }

        // === CRUD Operations ===

        public async Task<List<Schedule>> GetAllSchedulesAsync()
        {
            var schedules = await _scheduleRepository.GetAllAsync();
            return schedules.ToList();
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

        public async Task<Schedule> AddScheduleAsync(Schedule schedule)
        {
            // Проверка конфликтов
            if (await HasRoomConflictAsync(schedule.RoomId, schedule.StartTime, schedule.EndTime))
                throw new InvalidOperationException("Room is already booked for this time slot.");

            if (await HasInstructorConflictAsync(schedule.InstructorId, schedule.StartTime, schedule.EndTime))
                throw new InvalidOperationException("Instructor has another class at this time.");

            schedule.CreatedAt = DateTime.UtcNow;
            await _scheduleRepository.AddAsync(schedule);
            await _scheduleRepository.SaveChangesAsync();
            return schedule;
        }

        public async Task<Schedule> UpdateScheduleAsync(Schedule schedule)
        {
            if (await HasRoomConflictAsync(schedule.RoomId, schedule.StartTime, schedule.EndTime, schedule.Id))
                throw new InvalidOperationException("Room is already booked for this time slot.");

            if (await HasInstructorConflictAsync(schedule.InstructorId, schedule.StartTime, schedule.EndTime, schedule.Id))
                throw new InvalidOperationException("Instructor has another class at this time.");

            schedule.UpdatedAt = DateTime.UtcNow;
            await _scheduleRepository.UpdateScheduleAsync(schedule);
            await _scheduleRepository.SaveChangesAsync();
            return schedule;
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

        // === Conflict Checks ===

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

        // === Google Calendar Integration ===

        public async Task<Schedule> SyncWithGoogleCalendarAsync(Schedule schedule, string accessToken)
        {
            // TODO: Реализовать через Google Calendar API
            // 1. Создать/обновить событие в Google Calendar
            // 2. Сохранить GoogleCalendarEventId в schedule
            await Task.CompletedTask;
            return schedule;
        }

        public async Task<List<Schedule>> ImportFromGoogleCalendarAsync(string accessToken, DateTime start, DateTime end)
        {
            // TODO: Получить события из Google Calendar и создать Schedule
            await Task.CompletedTask;
            return new List<Schedule>();
        }

        public async Task DeleteFromGoogleCalendarAsync(int scheduleId, string accessToken)
        {
            var schedule = await _scheduleRepository.GetByIdAsync(scheduleId);
            if (schedule?.GoogleCalendarEventId != null)
            {
                // TODO: Вызов Google Calendar API для удаления
            }
            await Task.CompletedTask;
        }
    }
}
