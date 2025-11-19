namespace UniTimeCRM.Core.Dto;

public class ReportDto
{
    public int Id { get; set; }
    public string Type { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public string GeneratedBy { get; set; } = string.Empty;
    public string Data { get; set; } = string.Empty;
}