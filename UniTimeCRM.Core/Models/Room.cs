namespace UniTime.Models;

public class Room
{
    public int Id { get; set; }
    public string Name { get; set; } = ""; 
    public int Capacity { get; set; }
    public bool IsAvailable { get; set; } = true;

    public ICollection<Schedule>? Schedules { get; set; }
}
