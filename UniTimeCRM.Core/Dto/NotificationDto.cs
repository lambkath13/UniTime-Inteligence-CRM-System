namespace UniTimeCRM.Core.Dto;

public class NotificationDto
{
    public int Id { get; set; }
    public string Message { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public bool IsRead { get; set; }
}