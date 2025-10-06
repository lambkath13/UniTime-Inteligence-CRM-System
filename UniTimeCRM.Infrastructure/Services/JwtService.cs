using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using UniTime.Models;

namespace UniTimeCRM.Core.Services;

public interface IJwtService {
    string Generate(User user);
}

public class JwtService : IJwtService, Interfaces.IJwtService
{
    private readonly string _key;

    public JwtService(IConfiguration config) {
        _key = config["Jwt:Key"];
        if (string.IsNullOrEmpty(_key))
            throw new Exception("JWT key not configured!");
    }

    public string Generate(User user) {
        var claims = new[] {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Role, user.Role.ToString())
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_key));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            claims: claims,
            expires: DateTime.Now.AddHours(2),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}