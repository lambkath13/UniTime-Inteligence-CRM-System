using UniTime.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface INotificationRepository : IRepository<Notification>
    {
        Task<IEnumerable<Notification>> GetUnreadByUserAsync(int userId);
        Task MarkAllAsReadForUserAsync(int userId);
      Task<IEnumerable<Notification>> GetAllByUserAsync(int userId);

    }
}