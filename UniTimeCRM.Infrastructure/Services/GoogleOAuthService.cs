using System.Net.Http;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using UniTime.Dto;

namespace UniTimeCRM.Infrastructure.Services
{
    public class GoogleOAuthService
    {
        private readonly string _clientId;

        public GoogleOAuthService(IConfiguration config)
        {
            _clientId = config["GoogleAuth:ClientId"] 
                ?? throw new Exception("GoogleAuth:ClientId not configured");
        }

        public async Task<GoogleUserInfo?> ValidateGoogleTokenAsync(string idToken)
        {
            var url = $"https://oauth2.googleapis.com/tokeninfo?id_token={idToken}";
            var resp = await new HttpClient().GetAsync(url);
            
            if (!resp.IsSuccessStatusCode) return null;
            
            var json = await resp.Content.ReadAsStringAsync();
            var tokenInfo = JsonSerializer.Deserialize<GoogleUserInfo>(json, 
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

            if (tokenInfo?.Aud != _clientId) return null;

            return tokenInfo;
        }
    }
}
