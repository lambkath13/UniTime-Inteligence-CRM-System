using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTimeCRM.Core.Interfaces;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AgentController : ControllerBase
    {
        private readonly IAgentService _agentService;

        public AgentController(IAgentService agentService)
        {
            _agentService = agentService;
        }

        public class AskDto
        {
            public string Question { get; set; } = string.Empty;
        }

        [HttpPost("ask")]
        [Authorize] // можешь убрать, если бот должен быть доступен без логина
        public async Task<IActionResult> Ask([FromBody] AskDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Question))
                return BadRequest(new { error = "Question cannot be empty" });

            var answer = await _agentService.AskAsync(dto.Question);
            return Ok(new { answer });
        }
    }
}
