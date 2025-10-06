using UniTime.Models;
using UniTimeCRM.Core.ServiceInterface;

namespace UniTimeCRM.Infrastructure.Interfaces
{
    public interface ICourseRepository : IRepository<Course>
    {
        Task<IEnumerable<Course>> GetCoursesWithInstructorsAsync();
    }
}