using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using UniTime.Dto;
using UniTime.Models;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;

namespace UniTimeCRM.Infrastructure.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _userRepository;
        private readonly IConfiguration _configuration;
        private readonly AppDbContext _db;

        public AuthService(IUserRepository userRepository, IConfiguration configuration, AppDbContext db)
        {
            _userRepository = userRepository;
            _configuration = configuration;
            _db = db;
        }

        public async Task<User> RegisterAsync(RegisterDto dto)
        {
            var existing = await _userRepository.GetByEmailAsync(dto.Email);
            if (existing != null)
                throw new InvalidOperationException("User already exists.");

            var hashed = BCrypt.Net.BCrypt.HashPassword(dto.Password);

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                PasswordHash = hashed,
                Role = Enum.Parse<UserRole>(dto.Role, true)
            };

            await _userRepository.AddAsync(user);
            await _userRepository.SaveChangesAsync();

            switch (user.Role)
            {
                case UserRole.Admin:
                    {
                        var admin = new Admin
                        {
                            UserId = user.Id,
                            Position = "System Administrator",
                            Permissions = "FullAccess"
                        };
                        _db.Admins.Add(admin);
                        user.AdminProfile = admin;
                        break;
                    }

                case UserRole.Instructor:
                    {
                        var instructor = new Instructor
                        {
                            UserId = user.Id,
                            Position = "Instructor",
                            Department = user.Department ?? string.Empty
                        };
                        _db.Instructors.Add(instructor);
                        user.InstructorProfile = instructor;
                        break;
                    }

                case UserRole.Student:
                    {
                        var student = new Student
                        {
                            UserId = user.Id,
                            GroupName = user.Group?.Name ?? string.Empty,
                            YearOfStudy = 1
                        };
                        _db.Students.Add(student);
                        user.StudentProfile = student;
                        break;
                    }
            }

            await _db.SaveChangesAsync();
            return user;
        }


        public async Task<string> LoginAsync(LoginDto dto)
        {
            var user = await _userRepository.GetByEmailAsync(dto.Email)
                       ?? throw new UnauthorizedAccessException("User not found.");

            if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                throw new UnauthorizedAccessException("Invalid credentials.");

            return GenerateJwtToken(user);
        }

        public async Task<User?> GetCurrentUserAsync(int userId)
        {
            return await _userRepository.GetByIdAsync(userId);
        }

        public async Task<User?> GetCurrentUserByEmailAsync(string email)
        {
            return await _userRepository.GetByEmailAsync(email);
        }

        private string GenerateJwtToken(User user)
        {
            var jwtSettings = _configuration.GetSection("Jwt");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role.ToString())
            };

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"],
                audience: jwtSettings["Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(3),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public async Task<User> FindOrCreateFromGoogleAsync(GoogleUserInfo info)
        {
            if (info?.Email == null)
                throw new ArgumentException("Google user info is invalid");

            var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == info.Email);
            if (user != null) return user;

            user = new User
            {
                FullName = info.Name ?? "Unknown",
                Email = info.Email,
                Role = UserRole.Student
            };

            _db.Users.Add(user);
            await _db.SaveChangesAsync();
            return user;
        }
    }
}
