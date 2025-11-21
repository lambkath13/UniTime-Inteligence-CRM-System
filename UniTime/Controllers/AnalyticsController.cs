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
        [HttpGet("performance")]
        public async Task<IActionResult> GetPerformance()
        {
            var data = await _context.Grades
                .Include(g => g.Course)
                .GroupBy(g => g.Course)
                .Select(g => new
                {
                    courseName = g.Key != null ? g.Key.Name : "Unknown course",
                    // без Math.Round – просто среднее
                    averageGrade = g.Average(x => x.Value)
                })
                .OrderByDescending(x => x.averageGrade)
                .Take(10)
                .ToListAsync();

            return Ok(data);
        }

        // ---------- 2. Тренд посещаемости ----------
        [HttpGet("attendance")]
        public async Task<IActionResult> GetAttendance()
        {
            var data = await _context.Attendances
                .GroupBy(a => a.Date.Date)
                .Select(g => new
                {
                    date = g.Key,  // DateTime, фронт сам красиво форматирует
                    // проценты, но без Round – округлим на фронте
                    presentRate = g.Average(x => x.IsPresent ? 100.0 : 0.0)
                })
                .OrderBy(x => x.date)
                .ToListAsync();

            return Ok(data);
        }

        // ---------- 3. Нагрузка по курсам ----------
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
        [HttpGet("rooms")]
        public async Task<IActionResult> GetRooms()
        {
            var totalSessions = await _context.Schedules.CountAsync();
            if (totalSessions == 0)
                return Ok(Array.Empty<object>());

            var data = await _context.Schedules
                .Include(s => s.Room)
                .GroupBy(s => s.Room)
                .Select(g => new
                {
                    roomName = g.Key != null ? g.Key.Name : "Unknown room",
                    // сразу проценты, но без Math.Round
                    utilizationPercent = (double)g.Count() * 100.0 / totalSessions
                })
                .OrderByDescending(x => x.utilizationPercent)
                .ToListAsync();

            return Ok(data);
        }
    }
}
