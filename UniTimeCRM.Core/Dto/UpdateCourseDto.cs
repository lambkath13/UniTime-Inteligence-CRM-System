    public class UpdateCourseDto
    {
        public string Name { get; set; } = "";
        public string Description { get; set; } = "";
        public int DepartmentId { get; set; }
        public int DisciplineId { get; set; }

        public int InstructorId { get; set; }
        public int RoomId { get; set; }
    }