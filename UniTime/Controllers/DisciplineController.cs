using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/disciplines")] // исправлено на disciplines (было descipline)
    [Authorize]
    public class DisciplinesController : ControllerBase
    {
        private readonly IDisciplineService _service;

        public DisciplinesController(IDisciplineService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var disciplines = await _service.GetAllAsync();
            return Ok(disciplines);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var discipline = await _service.GetWithCoursesAsync(id);
            return discipline == null ? NotFound() : Ok(discipline);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Add([FromBody] Discipline discipline)
        {
            await _service.AddAsync(discipline);
            return Ok(new { message = "Discipline added successfully" });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] Discipline discipline)
        {
            if (id != discipline.Id) return BadRequest();
            await _service.UpdateAsync(discipline);
            return Ok(new { message = "Discipline updated successfully" });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return Ok(new { message = "Discipline deleted successfully" });
        }
    }
}
