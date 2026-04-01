using UserManagement.API.DBRepository;
using UserManagement.API.Logging;
using UserManagement.API.Models;

namespace UserManagement.API.Services;

public class UserDocumentService : IUserDocumentService
{
    private readonly IUserDocumentRepository _documentRepository;
    private readonly IAppLogger _logger;

    public UserDocumentService(IUserDocumentRepository documentRepository, IAppLogger logger)
    {
        _documentRepository = documentRepository;
        _logger = logger;
    }

    public IEnumerable<UserDocument> GetByUserId(Guid userId)
    {
        try
        {
            return _documentRepository.GetByUserId(userId);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to retrieve documents for user {userId}.", ex, nameof(GetByUserId));
            throw new Exception($"Failed to retrieve documents for user {userId}.", ex);
        }
    }

    public UserDocument? GetById(Guid id)
    {
        try
        {
            return _documentRepository.GetById(id);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to retrieve document {id}.", ex, nameof(GetById));
            throw new Exception($"Failed to retrieve document {id}.", ex);
        }
    }

    public UserDocument Upload(Guid userId, string fileName, string contentType, byte[] fileData)
    {
        try
        {
            var document = new UserDocument
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                FileName = fileName,
                ContentType = contentType,
                FileSize = fileData.Length,
                FileData = fileData,
                UploadedAt = DateTime.UtcNow
            };
            return _documentRepository.Create(document);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to upload document for user {userId}.", ex, nameof(Upload));
            throw new Exception($"Failed to upload document for user {userId}.", ex);
        }
    }

    public bool Delete(Guid id)
    {
        try
        {
            return _documentRepository.Delete(id);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to delete document {id}.", ex, nameof(Delete));
            throw new Exception($"Failed to delete document {id}.", ex);
        }
    }
}
