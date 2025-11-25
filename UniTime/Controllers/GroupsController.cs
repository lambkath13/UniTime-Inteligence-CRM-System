using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTime.Models;
using UniTimeCRM.Core.Interfaces;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/groups")]
    [Authorize]
    public class GroupsController : ControllerBase
    {
        private readonly IGroupService _service;

        public GroupsController(IGroupService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var groups = await _service.GetAllAsync();
            return Ok(groups.Select(g => new
            {
                id = g.Id,
                name = g.Name,
                year = g.Year
            }));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var group = await _service.GetByIdAsync(id);
            if (group == null) return NotFound();
            return Ok(group);
        }

        [HttpGet("{id}/students")]
        public async Task<IActionResult> GetWithStudents(int id)
        {
            var group = await _service.GetWithStudentsAsync(id);
            if (group == null) return NotFound();
            return Ok(group);
        }

        [HttpGet("year/{year}")]
        public async Task<IActionResult> GetByYear(int year)
        {
            var groups = await _service.GetByYearAsync(year);
            return Ok(groups);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] Group group)
        {
            await _service.AddAsync(group);
            return Ok(new { message = "Group created successfully", group });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] Group group)
        {
            if (id != group.Id) return BadRequest();
            await _service.UpdateAsync(group);
            return Ok(new { message = "Group updated successfully" });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return Ok(new { message = "Group deleted successfully" });
        }
    }
}
