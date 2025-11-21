namespace UniTime.Models;

public class Notification
{
    public int Id { get; set; }
    public string Message { get; set; } = string.Empty;
    public DateTime Date { get; set; } = DateTime.Now;

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public bool IsRead { get; set; } = false;
}
