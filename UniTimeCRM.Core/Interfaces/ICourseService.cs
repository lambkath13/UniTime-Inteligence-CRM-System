using UniTime.Models;
using UniTimeCRM.Core.Dto;

namespace UniTimeCRM.Core.Interfaces
{
    public interface ICourseService
    {
        Task<List<CourseListDto>> GetAllCoursesAsync();
        Task<CourseListDto?> GetCourseByIdAsync(int id);
        Task<CourseListDto> CreateCourseAsync(CreateCourseDto dto);
        Task<CourseListDto> UpdateCourseAsync(int id, UpdateCourseDto dto);
        Task DeleteCourseAsync(int id);
    }
}
