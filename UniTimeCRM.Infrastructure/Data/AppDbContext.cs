using Microsoft.EntityFrameworkCore;
using UniTime.Models;
using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Infrastructure.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        // --- Core Entities ---
        public DbSet<User> Users => Set<User>();
        public DbSet<Student> Students => Set<Student>();
        public DbSet<Instructor> Instructors => Set<Instructor>();
        public DbSet<Admin> Admins => Set<Admin>();

        public DbSet<Course> Courses => Set<Course>();
        public DbSet<Group> Groups => Set<Group>();
        public DbSet<Room> Rooms => Set<Room>();
        public DbSet<Schedule> Schedules => Set<Schedule>();
        public DbSet<Grade> Grades => Set<Grade>();
        public DbSet<Notification> Notifications => Set<Notification>();
        public DbSet<UserCourse> UserCourses => Set<UserCourse>();

        public DbSet<Faq> Faqs => Set<Faq>();
        public DbSet<Faculty> Faculties => Set<Faculty>();
        public DbSet<Department> Departments => Set<Department>();
        public DbSet<Discipline> Disciplines => Set<Discipline>();
        public DbSet<Attendance> Attendances => Set<Attendance>();
        public DbSet<Resource> Resources => Set<Resource>();
        public DbSet<Report> Reports => Set<Report>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // --- UserCourse Many-to-Many ---
            modelBuilder.Entity<UserCourse>()
                .HasKey(uc => new { uc.UserId, uc.CourseId });

            modelBuilder.Entity<UserCourse>()
                .HasOne(uc => uc.User)
                .WithMany(u => u.UserCourses)
                .HasForeignKey(uc => uc.UserId);

            modelBuilder.Entity<UserCourse>()
                .HasOne(uc => uc.Course)
                .WithMany(c => c.UserCourses)
                .HasForeignKey(uc => uc.CourseId);

            // --- Group–User relation ---
            modelBuilder.Entity<Group>()
                .HasMany(g => g.Students)
                .WithOne(u => u.Group)
                .HasForeignKey(u => u.GroupId)
                .OnDelete(DeleteBehavior.SetNull);

            // --- Schedule Relations ---
            modelBuilder.Entity<Schedule>()
                .HasOne(s => s.Room)
                .WithMany(r => r.Schedules)
                .HasForeignKey(s => s.RoomId);

            modelBuilder.Entity<Schedule>()
                .HasOne(s => s.Course)
                .WithMany(c => c.Schedules)
                .HasForeignKey(s => s.CourseId);

            modelBuilder.Entity<Schedule>()
                .HasOne(s => s.Group)
                .WithMany(g => g.Schedules)
                .HasForeignKey(s => s.GroupId);

            // --- Grade ---
            modelBuilder.Entity<Grade>()
                .HasOne(g => g.User)
                .WithMany(u => u.Grades)
                .HasForeignKey(g => g.UserId);

            modelBuilder.Entity<Grade>()
                .HasOne(g => g.Course)
                .WithMany()
                .HasForeignKey(g => g.CourseId);

            // --- Notification ---
            modelBuilder.Entity<Notification>()
                .HasOne(n => n.User)
                .WithMany(u => u.Notifications)
                .HasForeignKey(n => n.UserId);

            // --- Faculty–Department ---
            modelBuilder.Entity<Department>()
                .HasOne(d => d.Faculty)
                .WithMany(f => f.Departments)
                .HasForeignKey(d => d.FacultyId)
                .OnDelete(DeleteBehavior.Cascade);

            // --- Department–Course ---
            modelBuilder.Entity<Department>()
                .HasMany(d => d.Courses)
                .WithOne()
                .OnDelete(DeleteBehavior.Cascade);

            // --- Discipline–Course ---
            modelBuilder.Entity<Discipline>()
                .HasMany(d => d.Courses)
                .WithOne()
                .OnDelete(DeleteBehavior.SetNull);

            // --- Attendance ---
            modelBuilder.Entity<Attendance>()
                .HasOne(a => a.User)
                .WithMany()
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Attendance>()
                .HasOne(a => a.Schedule)
                .WithMany()
                .HasForeignKey(a => a.ScheduleId)
                .OnDelete(DeleteBehavior.Cascade);

            // --- Resource ---
            modelBuilder.Entity<Resource>()
                .HasOne(r => r.Room)
                .WithMany()
                .HasForeignKey(r => r.RoomId)
                .OnDelete(DeleteBehavior.SetNull);


        }
    }
}
