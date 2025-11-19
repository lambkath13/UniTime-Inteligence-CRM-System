using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/students")]
    [Authorize(Roles = "Admin,Instructor")]
    public class StudentController : ControllerBase
    {
        private readonly IStudentService _service;

        public StudentController(IStudentService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var students = await _service.GetAllAsync();
            return Ok(students);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var student = await _service.GetByIdAsync(id);
            return student == null ? NotFound() : Ok(student);
        }

        [HttpGet("group/{groupName}")]
        public async Task<IActionResult> GetByGroup(string groupName)
        {
            var groupStudents = await _service.GetByGroupAsync(groupName);
            return Ok(groupStudents);
        }

        [HttpPost]
        public async Task<IActionResult> Add([FromBody] Student student)
        {
            await _service.AddAsync(student);
            return Ok(new { message = "Student added successfully" });
        }

        [HttpPut]
        public async Task<IActionResult> Update([FromBody] Student student)
        {
            await _service.UpdateAsync(student);
            return Ok(new { message = "Student updated successfully" });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return Ok(new { message = "Student deleted successfully" });
        }
    }
}