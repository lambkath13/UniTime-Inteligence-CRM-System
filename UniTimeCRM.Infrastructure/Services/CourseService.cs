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

        // ===== Маппер сущность -> DTO =====

        private static CourseListDto MapToDto(Course c)
        {
            var instructors = c.UserCourses
                .Where(uc => uc.RoleInCourse == "Instructor")
                .Select(uc => uc.User)
                .Where(u => u != null)
                .Select(u => new CourseInstructorDto
                {
                    UserId = u!.Id,
                    FullName = u.FullName,
                    Email = u.Email
                })
                .Distinct()
                .ToList();

            var rooms = c.Schedules
                .Where(s => s.Room != null)
                .Select(s => s.Room!)
                .GroupBy(r => r.Id)
                .Select(g => g.First())
                .Select(r => new CourseRoomDto
                {
                    RoomId = r.Id,
                    Name = r.Name,
                    Capacity = r.Capacity
                })
                .ToList();

            return new CourseListDto
            {
                Id = c.Id,
                Name = c.Name,
                Description = c.Description,
                DepartmentId = c.DepartmentId,
                DisciplineId = c.DisciplineId,
                DepartmentName = c.Department?.Name ?? string.Empty,
                DisciplineName = c.Discipline?.Name ?? string.Empty,
                Instructors = instructors,
                Rooms = rooms
            };
        }

        // ===== READ =====

        public async Task<List<CourseListDto>> GetAllCoursesAsync()
        {
            var courses = await _courseRepository.GetAllAsync(); // с Include в репозитории
            return courses.Select(MapToDto).ToList();
        }

        public async Task<CourseListDto?> GetCourseByIdAsync(int id)
        {
            var course = await _courseRepository.GetCourseWithSchedulesAsync(id);
            return course == null ? null : MapToDto(course);
        }

        // ===== WRITE =====

        public async Task<CourseListDto> CreateCourseAsync(CreateCourseDto dto)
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

            // Привязка преподавателя
            var userCourse = new UserCourse
            {
                UserId = dto.InstructorId,
                CourseId = course.Id,
                RoleInCourse = "Instructor"
            };
            _context.UserCourses.Add(userCourse);

            // Базовое расписание с комнатой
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

            var full = await _courseRepository.GetCourseWithSchedulesAsync(course.Id) ?? course;
            return MapToDto(full);
        }

        public async Task<CourseListDto> UpdateCourseAsync(int id, UpdateCourseDto dto)
        {
            var course = await _courseRepository.GetCourseWithSchedulesAsync(id);
            if (course == null)
                throw new KeyNotFoundException($"Course with ID {id} not found");

            course.Name = dto.Name;
            course.Description = dto.Description;
            course.DepartmentId = dto.DepartmentId;
            course.DisciplineId = dto.DisciplineId;

            await _courseRepository.UpdateAsync(course);

            // Обновляем связь с инструктором
            var existingInstructorUC = await _context.UserCourses
                .FirstOrDefaultAsync(uc => uc.CourseId == id && uc.RoleInCourse == "Instructor");

            if (existingInstructorUC != null)
            {
                existingInstructorUC.UserId = dto.InstructorId;
            }
            else
            {
                _context.UserCourses.Add(new UserCourse
                {
                    CourseId = id,
                    UserId = dto.InstructorId,
                    RoleInCourse = "Instructor"
                });
            }

            // Обновляем/создаём расписание с комнатой
            var existingSchedule = course.Schedules.FirstOrDefault();
            if (existingSchedule != null)
            {
                existingSchedule.RoomId = dto.RoomId;
                existingSchedule.InstructorId = dto.InstructorId;
                existingSchedule.UpdatedAt = DateTime.UtcNow;
            }
            else
            {
                _context.Schedules.Add(new Schedule
                {
                    CourseId = id,
                    RoomId = dto.RoomId,
                    InstructorId = dto.InstructorId,
                    StartTime = DateTime.Today.AddHours(9),
                    EndTime = DateTime.Today.AddHours(10.5),
                    Type = LessonType.Lecture,
                    CreatedAt = DateTime.UtcNow
                });
            }

            await _context.SaveChangesAsync();

            var full = await _courseRepository.GetCourseWithSchedulesAsync(id) ?? course;
            return MapToDto(full);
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
