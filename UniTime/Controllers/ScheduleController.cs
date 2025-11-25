using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTime.Models;
using UniTime.Dto;
using UniTimeCRM.Core.Interfaces;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/schedule")]
    [Authorize]
    public class ScheduleController : ControllerBase
    {
        private readonly IScheduleService _service;

        public ScheduleController(IScheduleService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var schedules = await _service.GetAllSchedulesAsync();
            return Ok(schedules);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var schedule = await _service.GetScheduleByIdAsync(id);
            if (schedule == null) return NotFound();
            return Ok(schedule);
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

        [HttpGet("course/{courseId}")]
        public async Task<IActionResult> GetByCourse(int courseId)
        {
            var schedules = await _service.GetScheduleByCourseAsync(courseId);
            return Ok(schedules);
        }

        [HttpGet("range")]
        public async Task<IActionResult> GetByDateRange([FromQuery] DateTime start, [FromQuery] DateTime end)
        {
            var schedules = await _service.GetScheduleByDateRangeAsync(start, end);
            return Ok(schedules);
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Instructor")]
        public async Task<IActionResult> Add([FromBody] Schedule schedule)
        {
            try
            {
                var created = await _service.AddScheduleAsync(schedule);
                return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Instructor")]
        public async Task<IActionResult> Update(int id, [FromBody] Schedule schedule)
        {
            if (id != schedule.Id)
                return BadRequest(new { error = "ID mismatch" });

            try
            {
                var updated = await _service.UpdateScheduleAsync(schedule);
                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteScheduleAsync(id);
            return Ok(new { message = "Schedule deleted successfully" });
        }

        [HttpPost("sync-google")]
        [Authorize(Roles = "Admin,Instructor")]
        public async Task<IActionResult> SyncWithGoogleCalendar([FromBody] GoogleLoginDto dto)
        {
            try
            {
                var schedule = await _service.GetScheduleByIdAsync(dto.ScheduleId);
                if (schedule == null) return NotFound();

                var synced = await _service.SyncWithGoogleCalendarAsync(schedule, dto.AccessToken);
                return Ok(synced);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost("import-google")]
        [Authorize(Roles = "Admin,Instructor")]
        public async Task<IActionResult> ImportFromGoogleCalendar([FromBody] ImportGoogleCalendarDto dto)
        {
            try
            {
                var schedules = await _service.ImportFromGoogleCalendarAsync(dto.AccessToken, dto.Start, dto.End);
                return Ok(schedules);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpDelete("{id}/google")]
        [Authorize(Roles = "Admin,Instructor")]
        public async Task<IActionResult> DeleteFromGoogleCalendar(int id, [FromQuery] string accessToken)
        {
            try
            {
                await _service.DeleteFromGoogleCalendarAsync(id, accessToken);
                return Ok(new { message = "Event deleted from Google Calendar" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
    }
}
