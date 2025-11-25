using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UniTimeCRM.Infrastructure.Data;
using UniTimeCRM.Core.Dto;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/dashboard")]
    [Authorize(Roles = "Admin,Instructor")]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;
        
        public DashboardController(AppDbContext context) => _context = context;

        [HttpGet("upcoming")]
        public async Task<IActionResult> GetUpcoming()
        {
            var now = DateTime.Now;
            var to = now.AddDays(7);

            var items = await _context.Schedules
                .Include(s => s.Course)
                .Include(s => s.Room)
                .Include(s => s.Group)
                .Include(s => s.Instructor)
                    .ThenInclude(i => i.User)
                .Where(s => !s.IsDeleted && s.StartTime >= now && s.StartTime <= to)
                .OrderBy(s => s.StartTime)
                .Take(6)
                .Select(s => new UpcomingItemDto
                {
                    Start = s.StartTime,
                    Day = s.StartTime.Date == now.Date
                        ? "Today"
                        : s.StartTime.Date == now.Date.AddDays(1)
                            ? "Tomorrow"
                            : s.StartTime.ToString("ddd"),
                    Label = s.StartTime.ToString("HH:mm") + " • " + (s.Room.Name ?? "Room"),
                    Title = s.Course.Name ?? "Course",
                    Meta = s.Group != null ? $"Year {s.Group.Year} • {s.Group.Name}" : "General group",
                    Type = s.Type.ToString(),
                    InstructorName = s.Instructor.User.FullName,
                    OnlineLink = s.OnlineLink
                })
                .ToListAsync();

            return Ok(items);
        }

        [HttpGet("heatmap")]
        public async Task<IActionResult> GetHeatmap()
        {
            var now = DateTime.Now.Date;
            var from = now.AddDays(-27);

            var schedules = await _context.Schedules
                .Where(s => !s.IsDeleted && s.StartTime.Date >= from && s.StartTime.Date <= now)
                .ToListAsync();

            var weeks = new List<HeatmapPointDto>
            {
                new HeatmapPointDto { Week = "W1" },
                new HeatmapPointDto { Week = "W2" },
                new HeatmapPointDto { Week = "W3" },
                new HeatmapPointDto { Week = "W4" },
            };

            foreach (var s in schedules)
            {
                var diffDays = (int)(now - s.StartTime.Date).TotalDays;
                if (diffDays < 0 || diffDays > 27) continue;

                var weekIndex = 3 - (diffDays / 7);
                if (weekIndex < 0 || weekIndex > 3) continue;

                var dow = s.StartTime.DayOfWeek;
                var dayIndex = dow == DayOfWeek.Sunday ? 6 : (int)dow - 1;

                weeks[weekIndex].Values[dayIndex]++;
            }

            return Ok(weeks);
        }

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var stats = new
            {
                TotalSchedules = await _context.Schedules.CountAsync(s => !s.IsDeleted),
                UpcomingToday = await _context.Schedules.CountAsync(s => 
                    !s.IsDeleted && s.StartTime.Date == DateTime.Today),
                TotalCourses = await _context.Courses.CountAsync(),
                TotalInstructors = await _context.Instructors.CountAsync(),
                TotalRooms = await _context.Rooms.CountAsync()
            };

            return Ok(stats);
        }
    }
}
