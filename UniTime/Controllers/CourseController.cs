using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Infrastructure.Data;

[ApiController]
[Route("api/[controller]")]
public class CoursesController : ControllerBase
{
    private readonly AppDbContext _context;
    public CoursesController(AppDbContext context) => _context = context;

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetCourses() =>
        Ok(await _context.Courses.Include(c => c.UserCourses).ToListAsync());

    [HttpPost]
    [Authorize(Roles = "Admin,Instructor")]
    public async Task<IActionResult> CreateCourse(Course course)
    {
        _context.Courses.Add(course);
        await _context.SaveChangesAsync();
        return Ok(course);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,Instructor")]
    public async Task<IActionResult> UpdateCourse(int id, Course updated)
    {
        var course = await _context.Courses.FindAsync(id);
        if (course == null) return NotFound();

        course.Name = updated.Name;
        course.Description = updated.Description;
        await _context.SaveChangesAsync();
        return Ok(course);
    }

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