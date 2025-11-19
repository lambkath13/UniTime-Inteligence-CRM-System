using UniTime.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IRoomRepository : IRepository<Room>
    {
        Task<IEnumerable<Room>> GetAvailableRoomsAsync(DateTime day, TimeSpan start, TimeSpan end);
    }
}