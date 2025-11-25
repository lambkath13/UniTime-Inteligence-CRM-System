using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTime.Models;
using UniTimeCRM.Core.Interfaces;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/notifications")]
    [Authorize]
    public class NotificationsController : ControllerBase
    {
        private readonly INotificationService _service;

        public NotificationsController(INotificationService service)
        {
            _service = service;
        }

        // GET /api/notifications - все непрочитанные текущего пользователя
        [HttpGet]
        public async Task<IActionResult> GetUnread()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdStr)) return Unauthorized();
            
            var userId = int.Parse(userIdStr);
            var unread = await _service.GetUnreadByUserAsync(userId);
            return Ok(unread);
        }

        // GET /api/notifications/unread - альтернативный роут (оставляем для совместимости)
        [HttpGet("unread")]
        public async Task<IActionResult> GetUnreadAlt()
        {
            return await GetUnread();
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Instructor")]
        public async Task<IActionResult> Add([FromBody] Notification notification)
        {
            await _service.AddAsync(notification);
            return Ok(new { message = "Notification sent" });
        }

        [HttpPut("{id}/read")]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            await _service.MarkAsReadAsync(id);
            return Ok(new { message = "Notification marked as read" });
        }
    }
}
