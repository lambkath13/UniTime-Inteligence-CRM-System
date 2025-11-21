using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Infrastructure.Data;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/groups")]
    [Authorize] // общая авторизация для всех методов
    public class GroupsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public GroupsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetGroups()
        {
            var items = await _context.Groups
                .Select(g => new
                {
                    id = g.Id,
                    name = g.Name,
                    year = g.Year
                })
                .OrderBy(g => g.year)
                .ThenBy(g => g.name)
                .ToListAsync();

            return Ok(items);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateGroup([FromBody] Group group)
        {
            _context.Groups.Add(group);
            await _context.SaveChangesAsync();
            return Ok(group);
        }
    }
}
