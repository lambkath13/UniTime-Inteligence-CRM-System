public class GoogleLoginDto
{
    public required string AccessToken { get; set; }
    public int ScheduleId { get; set; }

}
public class GoogleUserInfo
{
    public string? Sub { get; set; }
    public string? Name { get; set; }
    public string? Email { get; set; }
    public string? Aud { get; set; }
}
