using UserManagement.API.Models;

namespace UserManagement.API.DBRepository;

public interface IUserRepository
{
    IEnumerable<User> GetAll();
    User? GetById(Guid id);
    User Create(User user);
    User? Update(Guid id, UpdateUserRequest request);
    bool Delete(Guid id);
    void DeleteAll();
}
