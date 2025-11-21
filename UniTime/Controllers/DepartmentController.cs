using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/department")]
    [Authorize]
    public class DepartmentController : ControllerBase
    {
        private readonly IDepartmentService _service;

        public DepartmentController(IDepartmentService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var departments = await _service.GetAllAsync();
            return Ok(departments);
        }

        [HttpGet("faculty/{facultyId}")]
        public async Task<IActionResult> GetByFaculty(int facultyId)
        {
            var departments = await _service.GetByFacultyAsync(facultyId);
            return Ok(departments);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Add([FromBody] Department department)
        {
            await _service.AddAsync(department);
            return Ok(new { message = "Department added successfully" });
        }

        [HttpPut]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update([FromBody] Department department)
        {
            await _service.UpdateAsync(department);
            return Ok(new { message = "Department updated successfully" });
        }
        
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return Ok(new { message = "Department deleted successfully" });
        }
    }
}