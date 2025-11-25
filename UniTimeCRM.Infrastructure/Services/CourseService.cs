using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.Dto;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Services
{
    public class CourseService : ICourseService
    {
        private readonly ICourseRepository _courseRepository;
        private readonly AppDbContext _context;

        public CourseService(ICourseRepository courseRepository, AppDbContext context)
        {
            _courseRepository = courseRepository;
            _context = context;
        }

        public async Task<IEnumerable<Course>> GetAllCoursesAsync()
        {
            return await _courseRepository.GetCoursesWithDetailsAsync();
        }

        public async Task<Course?> GetCourseByIdAsync(int id)
        {
            return await _courseRepository.GetCourseWithSchedulesAsync(id);
        }

        public async Task<Course> CreateCourseAsync(CreateCourseDto dto)
        {
            var course = new Course
            {
                Name = dto.Name,
                Description = dto.Description,
                DepartmentId = dto.DepartmentId,
                DisciplineId = dto.DisciplineId
            };

            await _courseRepository.AddAsync(course);
            await _courseRepository.SaveChangesAsync();

            // Привязываем инструктора
            var userCourse = new UserCourse
            {
                UserId = dto.InstructorId,
                CourseId = course.Id,
                RoleInCourse = "Instructor"
            };
            _context.UserCourses.Add(userCourse);

            // Создаём расписание
            var schedule = new Schedule
            {
                CourseId = course.Id,
                RoomId = dto.RoomId,
                InstructorId = dto.InstructorId,
                StartTime = DateTime.Today.AddHours(9),
                EndTime = DateTime.Today.AddHours(10.5),
                Type = LessonType.Lecture,
                CreatedAt = DateTime.UtcNow
            };
            _context.Schedules.Add(schedule);

            await _context.SaveChangesAsync();

            return course;
        }

        public async Task<Course> UpdateCourseAsync(int id, UpdateCourseDto dto)
        {
            var course = await _courseRepository.GetByIdAsync(id);
            if (course == null)
                throw new KeyNotFoundException($"Course with ID {id} not found");

            course.Name = dto.Name;
            course.Description = dto.Description;
            course.DepartmentId = dto.DepartmentId;
            course.DisciplineId = dto.DisciplineId;

            await _courseRepository.UpdateAsync(course);
            await _courseRepository.SaveChangesAsync();

            return course;
        }

        public async Task DeleteCourseAsync(int id)
        {
            var course = await _courseRepository.GetByIdAsync(id);
            if (course == null)
                throw new KeyNotFoundException($"Course with ID {id} not found");

            await _courseRepository.DeleteAsync(course);
            await _courseRepository.SaveChangesAsync();
        }
    }
}
