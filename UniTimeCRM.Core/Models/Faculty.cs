namespace UniTimeCRM.Core.Models;

public class Faculty
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    // --- Relations ---
    public ICollection<Department> Departments { get; set; } = new List<Department>();
}
