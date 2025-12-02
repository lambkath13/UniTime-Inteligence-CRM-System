using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using UniTimeCRM.Infrastructure.Data;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Repositories;
using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Infrastructure.Services;
using UniTimeCRM.Core.Services;
using UniTimeCRM.Infrastructure.Repositoies;
using IJwtService = UniTimeCRM.Core.Interfaces.IJwtService;
using UniTimeCRM.Infrastructure.ML;

namespace UniTimeCRM.Infrastructure.DependencyInjection
{
    public static class ServiceCollectionExtensions
    {
        public static IServiceCollection AddInfrastructure(
            this IServiceCollection services,
            IConfiguration configuration)
        {
            // --- DB Context ---
           services.AddDbContext<AppDbContext>(options =>
           {
            var conn = configuration.GetConnectionString("DefaultConnection");
            options.UseNpgsql(conn);
          });

            // --- Base Repositories ---
            services.AddScoped(typeof(IRepository<>), typeof(BaseRepository<>));

            // --- Academic Repositories ---
            services.AddScoped<ICourseRepository, CourseRepository>();
            services.AddScoped<IInstructorRepository, InstructorRepository>();
            services.AddScoped<IStudentRepository, StudentRepository>();
            services.AddScoped<IRoomRepository, RoomRepository>();
            services.AddScoped<IScheduleRepository, ScheduleRepository>();
            services.AddScoped<IUserRepository, UserRepository>();
            services.AddScoped<INotificationRepository, NotificationRepository>();
            services.AddScoped<IReportRepository, ReportRepository>();
            services.AddScoped<IFacultyRepository, FacultyRepository>();
            services.AddScoped<IDepartmentRepository, DepartmentRepository>();
            services.AddScoped<IDisciplineRepository, DisciplineRepository>();
            services.AddScoped<IFaqRepository, FaqRepository>();
            services.AddScoped<IGroupRepository, GroupRepository>();

            // --- Services (Application Layer) ---
            services.AddScoped<IAuthService, AuthService>();
            services.AddScoped<IUserService, UserService>();
            services.AddScoped<IInstructorService, InstructorService>();
            services.AddScoped<IStudentService, StudentService>();
            services.AddScoped<ICourseService, CourseService>();
            services.AddScoped<IScheduleService, ScheduleService>();
            services.AddScoped<IRoomService, RoomService>();
            services.AddScoped<INotificationService, NotificationService>();
            services.AddScoped<IFacultyService, FacultyService>();
            services.AddScoped<IDepartmentService, DepartmentService>();
            services.AddScoped<IDisciplineService, DisciplineService>();
            services.AddScoped<IReportService, ReportService>();
            services.AddScoped<IAgentService, AgentService>();
            services.AddScoped<IGroupService, GroupService>();
            services.AddScoped<GoogleCalendarService>();
            services.AddScoped<GoogleOAuthService>();


            // --- Auth & Security ---
            services.AddScoped<IJwtService, JwtService>();

            // --- Unit of Work (optional centralized transaction manager) ---
            services.AddScoped<IUnitOfWork, UnitOfWork>();

    var csvPath = "Data/grades.csv"; // путь до файла (от папки запуска)
    var mlService = new MLRegressionService();
    mlService.TrainFromCsv(csvPath);
    services.AddSingleton(mlService);

    return services;        
    }
    }
}
