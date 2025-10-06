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

        public async Task<IEnumerable<Schedule>> GetScheduleByGroupAsync(int groupId) =>
            await _scheduleRepository.GetSchedulesByGroupAsync(groupId);

        public async Task<IEnumerable<Schedule>> GetScheduleByInstructorAsync(int instructorId) =>
            await _scheduleRepository.GetSchedulesByInstructorAsync(instructorId);

        public async Task AddScheduleAsync(Schedule schedule)
        {
            await _scheduleRepository.AddAsync(schedule);
            await _scheduleRepository.SaveChangesAsync();
        }

        public async Task DeleteScheduleAsync(int id)
        {
            var s = await _scheduleRepository.GetByIdAsync(id);
            if (s != null)
            {
                _scheduleRepository.Remove(s);
                await _scheduleRepository.SaveChangesAsync();
            }
        }
    }
}