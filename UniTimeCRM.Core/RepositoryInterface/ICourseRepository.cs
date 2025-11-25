using UniTime.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface ICourseRepository : IRepository<Course>
    {
        Task<Course?> GetCourseWithSchedulesAsync(int id);
        Task<IEnumerable<Course>> GetCoursesWithDetailsAsync();
        Task<Course?> GetCourseWithInstructorsAsync(int id);
    }
}
