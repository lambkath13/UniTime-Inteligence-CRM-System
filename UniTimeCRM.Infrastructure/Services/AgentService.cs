using UniTimeCRM.Core.Interfaces;
using UniTimeCRM.Core.RepositoryInterface;

public class AgentService : IAgentService
{
    private readonly IFaqRepository _faqRepository;

    public AgentService(IFaqRepository faqRepository)
    {
        _faqRepository = faqRepository;
    }

    public async Task<string> AskAsync(string question)
    {
        if (string.IsNullOrWhiteSpace(question))
            return "Please ask a meaningful question.🙂";

        var faq = await _faqRepository.FindSimilarAsync(question);
        if (faq != null)
            return faq.Answer;

        return "Sorry, your question has not been answered yet.";
    }
}
