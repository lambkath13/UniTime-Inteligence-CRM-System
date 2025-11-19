namespace UniTimeCRM.Core.Interfaces;

public interface IAgentService
{
    Task<string> AskAsync(string question);
}
