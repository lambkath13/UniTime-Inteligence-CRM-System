using UniTime.Models;
using UniTimeCRM.Core.Dto;

namespace UniTimeCRM.Core.Interfaces
{
    public interface ICourseService
    {
        Task<IEnumerable<Course>> GetAllCoursesAsync();
        Task<Course?> GetCourseByIdAsync(int id);
        Task<Course> CreateCourseAsync(CreateCourseDto dto);
        Task<Course> UpdateCourseAsync(int id, UpdateCourseDto dto);
        Task DeleteCourseAsync(int id);
    }
}
