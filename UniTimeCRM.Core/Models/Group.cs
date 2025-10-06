namespace UniTime.Models;

public class Group
{
    public int Id { get; set; }
    public string Name { get; set; } = ""; 
    public int Year { get; set; }         

    // --- Relations ---
    public ICollection<User>? Students { get; set; }
    public ICollection<Schedule>? Schedules { get; set; }
}
