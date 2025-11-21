using UniTimeCRM.Core.Models;

namespace UniTime.Models;

public class Course
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    // --- Department (кафедра/отделение)
    public int? DepartmentId { get; set; }
    public Department? Department { get; set; }

    // --- Discipline (дисциплина)
    public int? DisciplineId { get; set; }
    public Discipline? Discipline { get; set; }

    // --- Relations ---
    public ICollection<UserCourse> UserCourses { get; set; } = new List<UserCourse>();
    public ICollection<Schedule> Schedules { get; set; } = new List<Schedule>();
}
