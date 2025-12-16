using UniTime.Models;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.RepositoryInterface;

namespace UniTimeCRM.Infrastructure.Services
{
    public class NotificationService : INotificationService
    {
        private readonly INotificationRepository _repo;

        public NotificationService(INotificationRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<Notification>> GetUnreadByUserAsync(int userId) =>
            await _repo.GetUnreadByUserAsync(userId);

        public async Task AddAsync(Notification notification)
        {
            await _repo.AddAsync(notification);
            await _repo.SaveChangesAsync();
        }

        public async Task MarkAsReadAsync(int id)
        {
            var n = await _repo.GetByIdAsync(id);
            if (n != null)
            {
                n.IsRead = true;
                await _repo.UpdateAsync(n);
                await _repo.SaveChangesAsync();
            }
        }

        public async Task MarkAllAsReadAsync(int userId)
        {
            var unread = await _repo.GetUnreadByUserAsync(userId);
            foreach (var n in unread)
                n.IsRead = true;

            await _repo.SaveChangesAsync();
        }

        public async Task<IEnumerable<Notification>> GetAllByUserAsync(int userId) =>
            await _repo.GetAllByUserAsync(userId);
    }
}
