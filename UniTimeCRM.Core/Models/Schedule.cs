using UniTimeCRM.Core.Models;

namespace UniTime.Models;

public class Schedule
{
    public int Id { get; set; }
    
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    
    public LessonType Type { get; set; } = LessonType.Lecture;
    
    public bool IsRecurring { get; set; } = false;
    public RecurrencePattern? RecurrencePattern { get; set; }
    public DateTime? RecurrenceEndDate { get; set; }
    
    public string? GoogleCalendarEventId { get; set; }
    
    public string? Notes { get; set; }
    public string? OnlineLink { get; set; } 
    
    public int RoomId { get; set; }
    public Room Room { get; set; } = null!;

    public int CourseId { get; set; }
    public Course Course { get; set; } = null!;

    public int? GroupId { get; set; }
    public Group? Group { get; set; }
    
    public int InstructorId { get; set; }
    public Instructor Instructor { get; set; } = null!;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    public bool IsDeleted { get; set; } = false;
}