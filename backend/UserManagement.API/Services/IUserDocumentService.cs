using UserManagement.API.Models;

namespace UserManagement.API.Services;

public interface IUserDocumentService
{
    IEnumerable<UserDocument> GetByUserId(Guid userId);
    UserDocument? GetById(Guid id);
    UserDocument Upload(Guid userId, string fileName, string contentType, byte[] fileData);
    bool Delete(Guid id);
}
