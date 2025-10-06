using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.ServiceInterface;

namespace UniTimeCRM.Infrastructure.Interfaces
{
    public interface IInstructorRepository : IRepository<Instructor>
    {
        Task<IEnumerable<Instructor>> GetInstructorsWithCoursesAsync();
    }
}