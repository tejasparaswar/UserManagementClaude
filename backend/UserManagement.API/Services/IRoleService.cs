using UserManagement.API.Models;

namespace UserManagement.API.Services;

public interface IRoleService
{
    IEnumerable<Role> GetAll();
    Role? GetById(Guid id);
    Role Create(CreateRoleRequest request);
    Role? Update(Guid id, UpdateRoleRequest request);
    bool Delete(Guid id);
}
