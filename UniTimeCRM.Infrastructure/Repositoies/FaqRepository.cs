using Microsoft.EntityFrameworkCore;
using UniTimeCRM.Core.Models;
using UniTimeCRM.Core.RepositoryInterface;
using UniTimeCRM.Infrastructure.Data;
using UniTimeCRM.Infrastructure.Repositoies;

namespace UniTimeCRM.Infrastructure.Repositories
{
    public class FaqRepository : BaseRepository<Faq>, IFaqRepository
    {
        public FaqRepository(AppDbContext context) : base(context) { }

        public async Task<Faq?> FindSimilarAsync(string userQuestion)
        {
            if (string.IsNullOrWhiteSpace(userQuestion))
                return null;

            var normalized = userQuestion.ToLower();

            return await _context.Faqs
                .OrderByDescending(f => f.Question.Length)
                .FirstOrDefaultAsync(f =>
                    f.Question.ToLower().Contains(normalized));
        }
    }
}
