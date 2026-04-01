using UserManagement.API.Models;

namespace UserManagement.API.DBRepository;

public interface IUserDocumentRepository
{
    IEnumerable<UserDocument> GetByUserId(Guid userId);
    UserDocument? GetById(Guid id);
    UserDocument Create(UserDocument document);
    bool Delete(Guid id);
}
