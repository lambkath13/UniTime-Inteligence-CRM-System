namespace UniTime.Models;

public class Notification
{
    public int Id { get; set; }
    public string Message { get; set; } = "";
    public DateTime Date { get; set; } = DateTime.Now;

    public int UserId { get; set; }
    public User User { get; set; }

    public bool IsRead { get; set; } = false;
}
