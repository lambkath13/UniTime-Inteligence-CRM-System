namespace UniTimeCRM.Core.Models;

public class Report
{
    public int Id { get; set; }
    public string Type { get; set; } = string.Empty; // e.g. "Performance", "Attendance", "Utilization"
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string GeneratedBy { get; set; } = string.Empty; // Admin or Instructor
    public string Data { get; set; } = string.Empty; // JSON or serialized
}