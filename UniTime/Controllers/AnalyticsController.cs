using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UniTimeCRM.Infrastructure.Data;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/analytics")]
    [Authorize]
    public class AnalyticsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AnalyticsController(AppDbContext context)
        {
            _context = context;
        }

        // ---------- 1. Средние оценки по курсам ----------
        // GET: /api/analytics/performance
        [HttpGet("performance")]
        public async Task<IActionResult> GetPerformance()
        {
            var data = await _context.Grades
                .Include(g => g.Course)
                .GroupBy(g => g.Course)
                .Select(g => new
                {
                    courseName = g.Key != null ? g.Key.Name : "Unknown course",
                    averageGrade = g.Average(x => x.Value)
                })
                .OrderByDescending(x => x.averageGrade)
                .Take(10)
                .ToListAsync();

            return Ok(data);
        }

        // ---------- 2. Тренд посещаемости ----------
        // GET: /api/analytics/attendance
        [HttpGet("attendance")]
        public async Task<IActionResult> GetAttendance()
        {
            var data = await _context.Attendances
                // группируем по дате (без времени)
                .GroupBy(a => a.Date.Date)
                .Select(g => new
                {
                    date = g.Key, // ВАЖНО: без ToString здесь!
                    presentRate = g.Average(x => x.IsPresent ? 100.0 : 0.0)
                })
                .OrderBy(x => x.date)
                .ToListAsync();

            return Ok(data);
        }

        // ---------- 3. Нагрузка по курсам ----------
        // GET: /api/analytics/workload
        [HttpGet("workload")]
        public async Task<IActionResult> GetWorkload()
        {
            var data = await _context.Schedules
                .Include(s => s.Course)
                .GroupBy(s => s.Course)
                .Select(g => new
                {
                    label = g.Key != null ? g.Key.Name : "Unknown course",
                    sessions = g.Count()
                })
                .OrderByDescending(x => x.sessions)
                .Take(10)
                .ToListAsync();

            return Ok(data);
        }

        // ---------- 4. Использование аудиторий ----------
        // GET: /api/analytics/rooms
        [HttpGet("rooms")]
        public async Task<IActionResult> GetRooms()
        {
            var totalSessions = await _context.Schedules.CountAsync();
            if (totalSessions == 0)
            {
                return Ok(Array.Empty<object>());
            }

            var data = await _context.Schedules
                .Include(s => s.Room)
                .GroupBy(s => s.Room)
                .Select(g => new
                {
                    roomName = g.Key != null ? g.Key.Name : "Unknown room",
                    utilization = (double)g.Count() / totalSessions
                })
                .OrderByDescending(x => x.utilization)
                .ToListAsync();

            return Ok(data);
        }
    }
}
