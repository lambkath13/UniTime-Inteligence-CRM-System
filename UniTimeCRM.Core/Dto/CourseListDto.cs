namespace UniTimeCRM.Core.Dto
{
    // Для списка / карточек курсов
    public class CourseListDto
    {
        public int Id { get; set; }

        // Основное
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;

        // Связи по Id
        public int? DepartmentId { get; set; }
        public int? DisciplineId { get; set; }

        // Удобные «человеческие» названия
        public string DepartmentName { get; set; } = string.Empty;
        public string DisciplineName { get; set; } = string.Empty;

        // Инструкторы (User’ы)
        public List<CourseInstructorDto> Instructors { get; set; } = new();

        // Аудитории
        public List<CourseRoomDto> Rooms { get; set; } = new();
    }

    public class CourseInstructorDto
    {
        public int UserId { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string? Email { get; set; }
    }

    public class CourseRoomDto
    {
        public int RoomId { get; set; }
        public string Name { get; set; } = string.Empty;
        public int? Capacity { get; set; }
    }
}
