using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;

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

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var instructors = await _service.GetAllAsync();
            return Ok(instructors);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var instructor = await _service.GetByIdAsync(id);
            return instructor == null ? NotFound() : Ok(instructor);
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