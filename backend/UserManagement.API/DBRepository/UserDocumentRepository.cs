using UserManagement.API.Data;
using UserManagement.API.Logging;
using UserManagement.API.Models;

namespace UserManagement.API.DBRepository;

public class UserDocumentRepository : IUserDocumentRepository
{
    private readonly UserDbContext _context;
    private readonly IAppLogger _logger;

    public UserDocumentRepository(UserDbContext context, IAppLogger logger)
    {
        _context = context;
        _logger = logger;
    }

    public IEnumerable<UserDocument> GetByUserId(Guid userId)
    {
        try
        {
            return [.. _context.UserDocuments
                .Where(d => d.UserId == userId)
                .OrderByDescending(d => d.UploadedAt)
                .Select(d => new UserDocument
                {
                    Id = d.Id,
                    UserId = d.UserId,
                    FileName = d.FileName,
                    ContentType = d.ContentType,
                    FileSize = d.FileSize,
                    UploadedAt = d.UploadedAt
                })];
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to retrieve documents for user {userId} from database.", ex, nameof(GetByUserId));
            throw new Exception($"Failed to retrieve documents for user {userId} from database.", ex);
        }
    }

    public UserDocument? GetById(Guid id)
    {
        try
        {
            return _context.UserDocuments.FirstOrDefault(d => d.Id == id);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to retrieve document {id} from database.", ex, nameof(GetById));
            throw new Exception($"Failed to retrieve document {id} from database.", ex);
        }
    }

    public UserDocument Create(UserDocument document)
    {
        try
        {
            _context.UserDocuments.Add(document);
            _context.SaveChanges();
            return document;
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to create document in database.", ex, nameof(Create));
            throw new Exception("Failed to create document in database.", ex);
        }
    }

    public bool Delete(Guid id)
    {
        try
        {
            var doc = _context.UserDocuments.FirstOrDefault(d => d.Id == id);
            if (doc is null) return false;
            _context.UserDocuments.Remove(doc);
            _context.SaveChanges();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to delete document {id} from database.", ex, nameof(Delete));
            throw new Exception($"Failed to delete document {id} from database.", ex);
        }
    }
}
