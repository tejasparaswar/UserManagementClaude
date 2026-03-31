namespace UserManagement.API.Logging;

public interface IAppLogger
{
    void LogError(string message, Exception? exception = null, string? source = null);
}
