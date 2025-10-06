namespace UniTime.Models;

public class Room
{
    public int Id { get; set; }
    public string Name { get; set; } = ""; // Аудитория, например "B-101"
    public int Capacity { get; set; }
    public bool IsAvailable { get; set; } = true;

    // --- Relations ---
    public ICollection<Schedule>? Schedules { get; set; }
}
