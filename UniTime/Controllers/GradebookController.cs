using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UniTimeCRM.Infrastructure.Data;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/gradebook")]
    [Authorize(Roles = "Admin,Instructor")]
    public class GradebookController : ControllerBase
    {
        private readonly AppDbContext _context;

        public GradebookController(AppDbContext context)
        {
            _context = context;
        }

        public class GradebookRow
        {
            public int StudentId { get; set; }
            public string StudentName { get; set; } = "";
            public int CourseId { get; set; }
            public string CourseName { get; set; } = "";
            public int Grade { get; set; }
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] int? courseId)
        {
            var query = from g in _context.Grades
                        join u in _context.Users on g.UserId equals u.Id
                        join c in _context.Courses on g.CourseId equals c.Id
                        select new GradebookRow
                        {
                            StudentId = u.Id,
                            StudentName = u.FullName,
                            CourseId = c.Id,
                            CourseName = c.Name,
                            Grade = g.Value
                        };

            if (courseId.HasValue)
            {
                query = query.Where(x => x.CourseId == courseId.Value);
            }

            var list = await query.ToListAsync();
            return Ok(list);
        }

        [HttpPut("{studentId:int}/{courseId:int}")]
        public async Task<IActionResult> UpdateGrade(int studentId, int courseId, [FromBody] dynamic body)
        {
            int newGrade = (int)body.grade;
            var grade = await _context.Grades
                .FirstOrDefaultAsync(g => g.UserId == studentId && g.CourseId == courseId);

            if (grade == null)
                return NotFound();

            grade.Value = newGrade;
            await _context.SaveChangesAsync();
            return Ok(grade);
        }
    }
}
