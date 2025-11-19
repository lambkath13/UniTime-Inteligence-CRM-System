using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTime.Models;
using UniTimeCRM.Core.Interfaces;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ScheduleController : ControllerBase
    {
        private readonly IScheduleService _service;

        public ScheduleController(IScheduleService service)
        {
            _service = service;
        }

        [HttpGet("group/{groupId}")]
        public async Task<IActionResult> GetByGroup(int groupId)
        {
            var schedules = await _service.GetScheduleByGroupAsync(groupId);
            return Ok(schedules);
        }

        [HttpGet("instructor/{instructorId}")]
        public async Task<IActionResult> GetByInstructor(int instructorId)
        {
            var schedules = await _service.GetScheduleByInstructorAsync(instructorId);
            return Ok(schedules);
        }

        [HttpPost]
        public async Task<IActionResult> Add([FromBody] Schedule schedule)
        {
            await _service.AddScheduleAsync(schedule);
            return Ok(new { message = "Schedule added successfully" });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteScheduleAsync(id);
            return Ok(new { message = "Schedule deleted successfully" });
        }
    }
}