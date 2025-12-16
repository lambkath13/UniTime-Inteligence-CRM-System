using UniTime.Models;

namespace UniTimeCRM.Core.Interfaces
{
    public interface INotificationService
    {
        Task<IEnumerable<Notification>> GetUnreadByUserAsync(int userId);
        Task AddAsync(Notification notification);
        Task MarkAsReadAsync(int id);
        Task MarkAllAsReadAsync(int userId);
        Task<IEnumerable<Notification>> GetAllByUserAsync(int userId);
    }
}