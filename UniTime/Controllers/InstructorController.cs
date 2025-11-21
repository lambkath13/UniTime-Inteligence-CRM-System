using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;
using System.Linq;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/instructors")]
    [Authorize(Roles = "Admin")]
    public class InstructorController : ControllerBase
    {
        private readonly IInstructorService _service;

        public InstructorController(IInstructorService service)
        {
            _service = service;
        }

        // --------- LIST ----------
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var instructors = await _service.GetAllAsync();

            var result = instructors.Select(i => new
            {
                id = i.Id,
                fullName = i.User != null ? i.User.FullName : string.Empty,
                email = i.User != null ? i.User.Email : string.Empty,
                department = i.Department,
                position = i.Position
            });

            return Ok(result);
        }

        // --------- DETAILS ----------
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var i = await _service.GetByIdAsync(id);
            if (i == null) return NotFound();

            var dto = new
            {
                id = i.Id,
                fullName = i.User != null ? i.User.FullName : string.Empty,
                email = i.User != null ? i.User.Email : string.Empty,
                department = i.Department,
                position = i.Position
            };

            return Ok(dto);
        }

        [HttpPost]
        public async Task<IActionResult> Add([FromBody] Instructor instructor)
        {
            await _service.AddAsync(instructor);
            return Ok(new { message = "Instructor added successfully" });
        }

        [HttpPut]
        public async Task<IActionResult> Update([FromBody] Instructor instructor)
        {
            await _service.UpdateAsync(instructor);
            return Ok(new { message = "Instructor updated successfully" });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return Ok(new { message = "Instructor deleted successfully" });
        }
    }
}
