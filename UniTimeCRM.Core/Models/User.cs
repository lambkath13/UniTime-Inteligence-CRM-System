using System.Text.RegularExpressions;
using UniTimeCRM.Core.Models;

namespace UniTime.Models
{
    public class User
    {
        public int Id { get; set; }

        public string FullName { get; set; } = "";
        public string Email { get; set; } = "";
        public string PasswordHash { get; set; } = "";

        public UserRole Role { get; set; } 

        public int? GroupId { get; set; }
        public Group? Group { get; set; }

        public string? Department { get; set; }

        public ICollection<UserCourse>? UserCourses { get; set; }     
        public ICollection<Grade>? Grades { get; set; }               
        public ICollection<Notification>? Notifications { get; set; } 
        public Student? StudentProfile { get; set; }
        public Instructor? InstructorProfile { get; set; }
        public Admin? AdminProfile { get; set; }
    }


}