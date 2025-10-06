using UniTime.Models;

namespace UniTimeCRM.Core.Models;

public class Resource
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public bool IsAvailable { get; set; } = true;

    // --- Relations ---
    public int? RoomId { get; set; }
    public Room? Room { get; set; }
}