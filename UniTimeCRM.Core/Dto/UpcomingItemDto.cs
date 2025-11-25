    namespace UniTimeCRM.Core.Dto;

    public class UpcomingItemDto
    {
        public string Day { get; set; } = "";
        public string Label { get; set; } = "";
        public string Title { get; set; } = "";
        public string Meta { get; set; } = "";
        public DateTime Start { get; set; }
        public string Type { get; set; } = string.Empty;
        public string InstructorName { get; set; } = string.Empty; 
        public string? OnlineLink { get; set; } 
    }