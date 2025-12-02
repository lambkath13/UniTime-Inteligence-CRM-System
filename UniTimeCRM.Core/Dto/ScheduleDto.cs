namespace UniTimeCRM.Core.Dto;

public class ScheduleDto
{
    public int Id { get; set; }
    public DateTime Day { get; set; }
    public TimeSpan Start { get; set; }
    public TimeSpan End { get; set; }
    public int RoomId { get; set; }
    public int CourseId { get; set; }
    public int GroupId { get; set; }
    public int InstructorId { get; set; }
}