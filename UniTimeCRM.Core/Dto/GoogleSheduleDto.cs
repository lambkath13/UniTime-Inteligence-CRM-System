namespace UniTimeCRM.Core.Dto
{
    public class GoogleScheduleDto
    {
        public int Id { get; set; }                // локальный Schedule/запись
        public string Title { get; set; } = string.Empty; // Course + Room
        public string? Description { get; set; }
        public DateTime StartUtc { get; set; }
        public DateTime EndUtc { get; set; }

        public int RoomId { get; set; }
        public int CourseId { get; set; }
        public int? GroupId { get; set; }

        public string? GoogleCalendarEventId { get; set; }
    }
}
