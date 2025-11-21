using UniTimeCRM.Core.Models;

namespace UniTime.Models;

public class Group
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Year { get; set; }

    public int? DepartmentId { get; set; }
    public Department Department { get; set; } = null!;

    // --- Relations ---
    public ICollection<Student> Students { get; set; } = new List<Student>();
    public ICollection<Schedule> Schedules { get; set; } = new List<Schedule>();
}
