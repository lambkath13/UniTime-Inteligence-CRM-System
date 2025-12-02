using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IFaqRepository : IRepository<Faq>
    {
        Task<Faq?> FindSimilarAsync(string userQuestion);
    }
}
