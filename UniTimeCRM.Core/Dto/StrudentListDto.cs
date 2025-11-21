 namespace UniTimeCRM.Core.Dto;

public class StudentListDto
{
    public int Id { get; set; }
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public int GroupId { get; set; }
    public string GroupName { get; set; } = "";
    public int YearOfStudy { get; set; }

    public int? DepartmentId { get; set; }
    public string? DepartmentName { get; set; }

    public int? FacultyId { get; set; }
    public string? FacultyName { get; set; }

    public int? DisciplineId { get; set; }
    public string? DisciplineName { get; set; }
}
