using UniTime.Models;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.RepositoryInterface;

namespace UniTimeCRM.Infrastructure.Services
{
    public class CourseService : ICourseService
    {
        private readonly ICourseRepository _courseRepository;

        public CourseService(ICourseRepository courseRepository)
        {
            _courseRepository = courseRepository;
        }

        public async Task<IEnumerable<Course>> GetAllCoursesAsync() =>
            await _courseRepository.GetAllAsync();

        public async Task<Course?> GetCourseAsync(int id) =>
            await _courseRepository.GetCourseWithSchedulesAsync(id);

        public async Task AddCourseAsync(Course course)
        {
            await _courseRepository.AddAsync(course);
            await _courseRepository.SaveChangesAsync();
        }

        public async Task UpdateCourseAsync(Course course)
        {
            _courseRepository.Update(course);
            await _courseRepository.SaveChangesAsync();
        }

        public async Task DeleteCourseAsync(int id)
        {
            var course = await _courseRepository.GetByIdAsync(id);
            if (course != null)
            {
                _courseRepository.Remove(course);
                await _courseRepository.SaveChangesAsync();
            }
        }
    }
}