using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UniTime.Dto;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Infrastructure.Services;

namespace UniTime.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }


        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            try
            {
                var user = await _authService.RegisterAsync(dto);

                return Ok(new
                {
                    id = user.Id,
                    fullName = user.FullName,
                    email = user.Email,
                    role = user.Role.ToString()
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { error = "Internal server error" });
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            try
            {
                var token = await _authService.LoginAsync(dto);
                return Ok(new { token });
            }
            catch (UnauthorizedAccessException)
            {
                return Unauthorized(new { error = "Invalid credentials" });
            }
        }

[HttpPost("google-login")]
public async Task<IActionResult> GoogleLogin(
    [FromBody] GoogleLoginDto dto,
    [FromServices] GoogleOAuthService googleService,
    [FromServices] IJwtService jwtService)
{
    var googleUser = await googleService.ValidateGoogleTokenAsync(dto.AccessToken);
    if (googleUser == null || string.IsNullOrEmpty(googleUser.Email))
        return Unauthorized(new { error = "Invalid Google token." });

    var user = await _authService.FindOrCreateFromGoogleAsync(googleUser);
    if (user == null) return StatusCode(500, new { error = "User not found or created." });

    var token = jwtService.Generate(user);
    return Ok(new { token });
}


        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> Me()
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var user = await _authService.GetCurrentUserAsync(userId);

            if (user == null)
                return NotFound(new { error = "User not found" });

            return Ok(new
            {
                user.Id,
                user.FullName,
                user.Email,
                Role = user.Role.ToString()
            });
        }
    }
}