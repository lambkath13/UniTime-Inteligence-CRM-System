using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;
using System.Linq;
using UniTimeCRM.Core.Dto;
using UniTimeCRM.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/students")]
    [Authorize(Roles = "Admin,Instructor")]
    public class StudentController : ControllerBase
    {
        private readonly IStudentService _service;
        private readonly AppDbContext _context;

        public StudentController(IStudentService service, AppDbContext context)
        {
            _service = service;
            _context = context;
        }

        // --------- LIST ----------

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var items = await _context.Students
                .Include(s => s.User)
                .Include(s => s.Group)
                    .ThenInclude(g => g.Department)
                        .ThenInclude(d => d.Faculty)
                .Include(s => s.Enrollments!)
                    .ThenInclude(e => e.Course)
                        .ThenInclude(c => c.Discipline)
                .Select(s => new StudentListDto
                {
                    Id = s.Id,
                    FullName = s.User.FullName,
                    Email = s.User.Email,

                    GroupId = s.GroupId,
                    GroupName = s.Group.Name,
                    YearOfStudy = s.YearOfStudy,

                    DepartmentId = s.Group.DepartmentId,
                    DepartmentName = s.Group.Department != null
                        ? s.Group.Department.Name
                        : null,

                    FacultyId = s.Group.Department != null
                        ? (int?)s.Group.Department.FacultyId
                        : null,
                    FacultyName = s.Group.Department != null
                        ? s.Group.Department.Faculty.Name
                        : null,

                    DisciplineId = s.Enrollments!
                        .Where(e => e.Course.DisciplineId != null)
                        .Select(e => (int?)e.Course.DisciplineId)
                        .FirstOrDefault(),

                    DisciplineName = s.Enrollments!
                        .Where(e => e.Course.Discipline != null)
                        .Select(e => e.Course.Discipline!.Name)
                        .FirstOrDefault()
                })
                .ToListAsync();

            return Ok(items);
        }



        // --------- DETAILS ----------
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var s = await _service.GetByIdAsync(id);
            if (s == null) return NotFound();

            var dto = new
            {
                id = s.Id,
                fullName = s.User != null ? s.User.FullName : string.Empty,
                email = s.User != null ? s.User.Email : string.Empty,
                groupName = s.GroupName,
                yearOfStudy = s.YearOfStudy
            };

            return Ok(dto);
        }

        [HttpGet("group/{groupName}")]
        public async Task<IActionResult> GetByGroup(string groupName)
        {
            var students = await _service.GetByGroupAsync(groupName);

            var result = students.Select(s => new
            {
                id = s.Id,
                fullName = s.User != null ? s.User.FullName : string.Empty,
                email = s.User != null ? s.User.Email : string.Empty,
                groupName = s.GroupName,
                yearOfStudy = s.YearOfStudy
            });

            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Add([FromBody] Student student)
        {
            await _service.AddAsync(student);
            return Ok(new { message = "Student added successfully" });
        }

        [HttpPut]
        public async Task<IActionResult> Update([FromBody] Student student)
        {
            await _service.UpdateAsync(student);
            return Ok(new { message = "Student updated successfully" });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return Ok(new { message = "Student deleted successfully" });
        }
    }
}
