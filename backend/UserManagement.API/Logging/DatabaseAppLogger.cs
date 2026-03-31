using Microsoft.Data.SqlClient;

namespace UserManagement.API.Logging;

public class DatabaseAppLogger : IAppLogger
{
    private readonly string _connectionString;

    public DatabaseAppLogger(string connectionString)
    {
        _connectionString = connectionString;
    }

    public void LogError(string message, Exception? exception = null, string? source = null)
    {
        try
        {
            using var connection = new SqlConnection(_connectionString);
            connection.Open();

            using var command = connection.CreateCommand();
            command.CommandText = @"
                INSERT INTO AppLogs (Timestamp, Level, Message, ExceptionType, ExceptionMessage, StackTrace, Source)
                VALUES (@Timestamp, @Level, @Message, @ExceptionType, @ExceptionMessage, @StackTrace, @Source)";

            command.Parameters.AddWithValue("@Timestamp", DateTime.UtcNow);
            command.Parameters.AddWithValue("@Level", "Error");
            command.Parameters.AddWithValue("@Message", (object)message);
            command.Parameters.AddWithValue("@ExceptionType",  (object?)exception?.GetType().FullName  ?? DBNull.Value);
            command.Parameters.AddWithValue("@ExceptionMessage", (object?)exception?.Message           ?? DBNull.Value);
            command.Parameters.AddWithValue("@StackTrace",      (object?)exception?.StackTrace         ?? DBNull.Value);
            command.Parameters.AddWithValue("@Source",          (object?)source                        ?? DBNull.Value);

            command.ExecuteNonQuery();
        }
        catch
        {
            // Logging must never throw — swallow silently
        }
    }
}
