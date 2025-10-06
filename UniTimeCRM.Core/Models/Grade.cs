namespace UniTime.Models;

public class Grade
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User User { get; set; }

    public int CourseId { get; set; }
    public Course Course { get; set; }

    public int Value { get; set; } // Оценка
    public DateTime Date { get; set; } = DateTime.Now;
}
