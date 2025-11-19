using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DisciplineController : ControllerBase
    {
        private readonly IDisciplineService _service;

        public DisciplineController(IDisciplineService service)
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
    }
}