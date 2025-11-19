using UniTime.Models;

namespace UniTimeCRM.Core.Models;

public class Attendance
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User User { get; set; }

    public int ScheduleId { get; set; }
    public Schedule Schedule { get; set; }

    public bool IsPresent { get; set; }
    public DateTime Date { get; set; } = DateTime.Now;
}