using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IInstructorRepository : IRepository<Instructor>
    {
         new Task<IEnumerable<Instructor>> GetAllAsync();
        Task<Instructor?> GetInstructorWithCoursesAsync(int id);
    }
}