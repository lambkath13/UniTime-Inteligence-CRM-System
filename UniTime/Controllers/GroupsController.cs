using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Infrastructure.Data;

namespace UniTime.Controllers;

[ApiController]
[Route("api/[controller]")]
public class GroupsController : ControllerBase
{
    private readonly AppDbContext _context;
    public GroupsController(AppDbContext context) => _context = context;

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetGroups() =>
        Ok(await _context.Groups.Include(g => g.Students).ToListAsync());

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateGroup(Group group)
    {
        _context.Groups.Add(group);
        await _context.SaveChangesAsync();
        return Ok(group);
    }
}
