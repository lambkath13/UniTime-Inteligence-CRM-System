using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IInstructorRepository : IRepository<Instructor>
    {
        Task<Instructor?> GetInstructorWithCoursesAsync(int id);
    }
}