using UniTime.Models;

namespace UniTimeCRM.Core.Models;

public class Grade
{
    public int Id { get; set; }

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public int CourseId { get; set; }
    public Course Course { get; set; } = null!;

    public int Value { get; set; }          // Оценка
    public DateTime Date { get; set; } = DateTime.Now;
}
