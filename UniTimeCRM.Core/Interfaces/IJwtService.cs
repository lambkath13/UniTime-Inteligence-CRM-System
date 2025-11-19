using UniTime.Models;

namespace UniTimeCRM.Core.Interfaces;

public interface IJwtService
{
    string Generate(User user);
}