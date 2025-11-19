using UniTime.Models;

namespace UniTimeCRM.Core.Models;

public class Department
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;

    public int FacultyId { get; set; }
    public Faculty Faculty { get; set; }

    // --- Relations ---
    public ICollection<Course> Courses { get; set; } = new List<Course>();
    public ICollection<Instructor> Instructors { get; set; } = new List<Instructor>();
}