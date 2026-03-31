using System.Text;

namespace UserManagement.API.Logging;

public class FileAppLogger : IAppLogger
{
    private readonly string _filePath;
    private static readonly object _lock = new();

    public FileAppLogger(string filePath)
    {
        _filePath = filePath;
        try
        {
            var dir = Path.GetDirectoryName(Path.GetFullPath(_filePath));
            if (!string.IsNullOrEmpty(dir))
                Directory.CreateDirectory(dir);
        }
        catch
        {
            // If directory creation fails logging will silently fail below
        }
    }

    public void LogError(string message, Exception? exception = null, string? source = null)
    {
        try
        {
            var sb = new StringBuilder();
            sb.AppendLine($"[{DateTime.UtcNow:yyyy-MM-dd HH:mm:ss} UTC] [ERROR]");

            if (!string.IsNullOrEmpty(source))
                sb.AppendLine($"  Source   : {source}");

            sb.AppendLine($"  Message  : {message}");

            if (exception is not null)
            {
                sb.AppendLine($"  Exception: {exception.GetType().FullName}: {exception.Message}");
                if (exception.InnerException is not null)
                    sb.AppendLine($"  Inner    : {exception.InnerException.GetType().FullName}: {exception.InnerException.Message}");
                sb.AppendLine($"  Stack    :");
                foreach (var line in (exception.StackTrace ?? string.Empty).Split('\n'))
                    sb.AppendLine($"    {line.TrimEnd()}");
            }

            sb.AppendLine(new string('-', 80));

            lock (_lock)
            {
                File.AppendAllText(_filePath, sb.ToString(), Encoding.UTF8);
            }
        }
        catch
        {
            // Logging must never throw — swallow silently
        }
    }
}
