using UserManagement.API.Models;

namespace UserManagement.API.Services;

public interface IUserService
{
    IEnumerable<User> GetAll();
    User? GetById(Guid id);
    User Create(CreateUserRequest request);
    User? Update(Guid id, UpdateUserRequest request);
    bool Delete(Guid id);
    void DeleteAll();
}
