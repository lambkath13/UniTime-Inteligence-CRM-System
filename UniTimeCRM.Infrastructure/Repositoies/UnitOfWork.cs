using UniTimeCRM.Infrastructure.Data;
using UniTimeCRM.Core.RepositoryInterface;

namespace UniTimeCRM.Infrastructure.Repositories
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly AppDbContext _context;

        public IUserRepository Users { get; }
        public ICourseRepository Courses { get; }
        public IStudentRepository Students { get; }
        public IInstructorRepository Instructors { get; }
        public IScheduleRepository Schedules { get; }
        public IRoomRepository Rooms { get; }
        public INotificationRepository Notifications { get; }

        public UnitOfWork(
            AppDbContext context,
            IUserRepository users,
            ICourseRepository courses,
            IStudentRepository students,
            IInstructorRepository instructors,
            IScheduleRepository schedules,
            IRoomRepository rooms,
            INotificationRepository notifications)
        {
            _context = context;
            Users = users;
            Courses = courses;
            Students = students;
            Instructors = instructors;
            Schedules = schedules;
            Rooms = rooms;
            Notifications = notifications;
        }

        public async Task<int> CompleteAsync() => await _context.SaveChangesAsync();
        public void Dispose() => _context.Dispose();
    }
}