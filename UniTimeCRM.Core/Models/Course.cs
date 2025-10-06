namespace UniTime.Models
{
    public class Course
    {
        public int Id { get; set; }
        public string Name { get; set; } = "";
        public string Description { get; set; } = "";

        // --- Relations ---
        public ICollection<UserCourse>? UserCourses { get; set; } // студенты и преподаватели
        public ICollection<Schedule>? Schedules { get; set; }     // занятия в расписании
    }

}