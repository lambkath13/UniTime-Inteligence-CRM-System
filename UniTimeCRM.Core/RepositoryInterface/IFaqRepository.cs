using UniTimeCRM.Core.Models;

namespace UniTimeCRM.Core.RepositoryInterface
{
    public interface IFaqRepository : IRepository<Faq>
    {
        // Поиск похожего вопроса по тексту
        Task<Faq?> FindSimilarAsync(string userQuestion);
    }
}
