using System.ComponentModel.DataAnnotations.Schema;
using UniTime.Models;

namespace UniTimeCRM.Core.Models
{
    public class Instructor
    {
        public int Id { get; set; }

        public int UserId { get; set; }
        [ForeignKey(nameof(UserId))]
        public User User { get; set; } = null!;

        public string Position { get; set; } = string.Empty;
        public string Department { get; set; } = string.Empty;

        public ICollection<Course> Courses { get; set; } = new List<Course>();
    }
}