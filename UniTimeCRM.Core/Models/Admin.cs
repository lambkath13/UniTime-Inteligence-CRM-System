using System.ComponentModel.DataAnnotations.Schema;
using UniTime.Models;

namespace UniTimeCRM.Core.Models
{
    public class Admin
    {
        public int Id { get; set; }

        public int UserId { get; set; }
        [ForeignKey(nameof(UserId))]
        public User User { get; set; } = null!;

        public string Position { get; set; } = "System Administrator";
        public string Permissions { get; set; } = "FullAccess";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
