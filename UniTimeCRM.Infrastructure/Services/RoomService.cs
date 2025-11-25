using UniTime.Models;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.RepositoryInterface;

namespace UniTimeCRM.Infrastructure.Services
{
    public class RoomService : IRoomService
    {
        private readonly IRoomRepository _repo;

        public RoomService(IRoomRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<Room>> GetAvailableRoomsAsync(DateTime day, TimeSpan start, TimeSpan end) =>
            await _repo.GetAvailableRoomsAsync(day, start, end);

        public async Task<IEnumerable<Room>> GetAllAsync() => await _repo.GetAllAsync();
        
        public async Task AddAsync(Room room) 
        { 
            await _repo.AddAsync(room); 
            await _repo.SaveChangesAsync(); 
        }
        
        public async Task UpdateAsync(Room room) 
        { 
            await _repo.UpdateAsync(room); 
            await _repo.SaveChangesAsync(); 
        }
        
        public async Task DeleteAsync(int id)
        {
            var r = await _repo.GetByIdAsync(id);
            if (r != null) 
            { 
                await _repo.DeleteAsync(r); 
                await _repo.SaveChangesAsync(); 
            }
        }
    }
}
