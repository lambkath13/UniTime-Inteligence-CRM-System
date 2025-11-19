using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin,Instructor")]
    public class ReportController : ControllerBase
    {
        private readonly IReportService _service;

        public ReportController(IReportService service)
        {
            _service = service;
        }

        [HttpGet("{type}")]
        public async Task<IActionResult> GetByType(string type)
        {
            var reports = await _service.GetByTypeAsync(type);
            return Ok(reports);
        }

        [HttpPost]
        public async Task<IActionResult> Add([FromBody] Report report)
        {
            await _service.AddAsync(report);
            return Ok(new { message = "Report generated successfully" });
        }
    }
}