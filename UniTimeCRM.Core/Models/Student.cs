using System.ComponentModel.DataAnnotations.Schema;
using UniTime.Models;

namespace UniTimeCRM.Core.Models
{
    public class Student
    {
        public int Id { get; set; }

        public int UserId { get; set; }
        [ForeignKey(nameof(UserId))]
        public User User { get; set; } = null!;

        public int GroupId { get; set; }
        public Group Group { get; set; } = null!;
        public string GroupName { get; set; } = string.Empty;
        public int YearOfStudy { get; set; }

        public ICollection<UserCourse>? Enrollments { get; set; }

    }
}