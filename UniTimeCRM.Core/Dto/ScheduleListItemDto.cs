namespace UniTimeCRM.Core.Dto
{
    public class ScheduleListItemDto
    {
        public int Id { get; set; }
        public string CourseName { get; set; } = string.Empty;
        public string RoomName { get; set; } = string.Empty;
        public string? GroupName { get; set; }

        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }

        public string? Day { get; set; }
        public string? Type { get; set; }
    }
}
