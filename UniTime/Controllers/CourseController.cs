using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.Models;          // если нужно для UserRole
using UniTimeCRM.Infrastructure.Data;

[ApiController]
[Route("api/courses")]
public class CoursesController : ControllerBase
{
    private readonly AppDbContext _context;
    public CoursesController(AppDbContext context) => _context = context;

    // DTO для создания курса
    public class CreateCourseDto
    {
        public string Name { get; set; } = "";
        public string Description { get; set; } = "";
        public int DepartmentId { get; set; }
        public int DisciplineId { get; set; }

        public int InstructorId { get; set; }
        public int RoomId { get; set; }
    }

    // ====== GET: api/courses  (для карточек) ======
    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetCourses()
    {
        var courses = await _context.Courses
            .Include(c => c.Department)
            .Include(c => c.Discipline)
            .Include(c => c.UserCourses)!.ThenInclude(uc => uc.User)
            .Include(c => c.Schedules)!.ThenInclude(s => s.Room)
            .Select(c => new
            {
                c.Id,
                c.Name,
                c.Description,

                DepartmentId = c.DepartmentId,
                DisciplineId = c.DisciplineId,

                Department = c.Department == null
                    ? null
                    : new
                    {
                        c.Department.Id,
                        c.Department.Name
                    },

                Discipline = c.Discipline == null
                    ? null
                    : new
                    {
                        c.Discipline.Id,
                        c.Discipline.Name
                    },

                UserCourses = c.UserCourses!.Select(uc => new
                {
                    uc.UserId,
                    uc.RoleInCourse,
                    User = uc.User == null
                        ? null
                        : new
                        {
                            uc.User.Id,
                            uc.User.FullName,
                            uc.User.Email,
                            uc.User.Department
                        }
                }),

                Schedules = c.Schedules!.Select(s => new
                {
                    s.Id,
                    Room = s.Room == null
                        ? null
                        : new
                        {
                            s.Room.Id,
                            s.Room.Name,
                            s.Room.Capacity
                        }
                })
            })
            .ToListAsync();

        return Ok(courses);
    }

    // ====== POST: api/courses  (создание курса) ======
    [HttpPost]
    [Authorize(Roles = "Admin,Instructor")]
    public async Task<IActionResult> CreateCourse([FromBody] CreateCourseDto dto)
    {
        // создаём сам курс
        var course = new Course
        {
            Name = dto.Name,
            Description = dto.Description,
            DepartmentId = dto.DepartmentId,
            DisciplineId = dto.DisciplineId
        };

        _context.Courses.Add(course);
        await _context.SaveChangesAsync(); // чтобы появился Id

        // привязываем инструктора через UserCourse
        var userCourse = new UserCourse
        {
            UserId = dto.InstructorId,
            CourseId = course.Id,
            RoleInCourse = "Instructor"
        };
        _context.UserCourses.Add(userCourse);

        // создаём одно занятие с выбранной комнатой
        var schedule = new Schedule
        {
            CourseId = course.Id,
            RoomId = dto.RoomId,
            Day = DateTime.Today,
            Start = new TimeSpan(9, 0, 0),
            End = new TimeSpan(10, 30, 0)
        };
        _context.Schedules.Add(schedule);

        await _context.SaveChangesAsync();

        // ВАЖНО: не возвращаем entity с навигациями → нет циклов
        // Фронт всё равно делает reload /courses
        return NoContent();
    }

    // ====== PUT: api/courses/{id} (обновление курса) ======
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,Instructor")]
    public async Task<IActionResult> UpdateCourse(int id, [FromBody] CreateCourseDto dto)
    {
        var course = await _context.Courses.FindAsync(id);
        if (course == null) return NotFound();

        course.Name = dto.Name;
        course.Description = dto.Description;
        course.DepartmentId = dto.DepartmentId;
        course.DisciplineId = dto.DisciplineId;

        await _context.SaveChangesAsync();

        // тут тоже отдаём минимальный ответ без навигаций
        return NoContent();
    }

    // ====== DELETE: api/courses/{id} ======
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteCourse(int id)
    {
        var course = await _context.Courses.FindAsync(id);
        if (course == null) return NotFound();

        _context.Courses.Remove(course);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
