namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IUnitOfWork : IDisposable
    {
        IUserRepository Users { get; }
        ICourseRepository Courses { get; }
        IStudentRepository Students { get; }
        IInstructorRepository Instructors { get; }
        IScheduleRepository Schedules { get; }
        IRoomRepository Rooms { get; }
        INotificationRepository Notifications { get; }

        Task<int> CompleteAsync();
    }
}