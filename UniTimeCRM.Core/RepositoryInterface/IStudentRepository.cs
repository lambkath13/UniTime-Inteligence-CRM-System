using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IStudentRepository : IRepository<Student>
    {
        Task<Student?> GetStudentWithCoursesAsync(int id);
        Task<IEnumerable<Student>> GetStudentsByGroupAsync(string groupName);
    }
}