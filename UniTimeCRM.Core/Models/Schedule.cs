using System.Text.RegularExpressions;

namespace UniTime.Models;

public class Schedule
{
    public int Id { get; set; }
    public DateTime Day { get; set; }
    public TimeSpan Start { get; set; }
    public TimeSpan End { get; set; }

    // Связи
    public int RoomId { get; set; }
    public Room Room { get; set; }

    public int CourseId { get; set; }
    public Course Course { get; set; }

    public int? GroupId { get; set; }
    public Group? Group { get; set; }
}
