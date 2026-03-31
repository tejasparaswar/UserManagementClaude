using UserManagement.API.Models;

namespace UserManagement.API.DBRepository;

public interface IRoleRepository
{
    IEnumerable<Role> GetAll();
    Role? GetById(Guid id);
    Role Create(Role role);
    Role? Update(Guid id, UpdateRoleRequest request);
    bool Delete(Guid id);
}
