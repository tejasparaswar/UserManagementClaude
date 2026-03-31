using UserManagement.API.DBRepository;
using UserManagement.API.Logging;
using UserManagement.API.Models;

namespace UserManagement.API.Services;

public class RoleService : IRoleService
{
    private readonly IRoleRepository _roleRepository;
    private readonly IAppLogger _logger;

    public RoleService(IRoleRepository roleRepository, IAppLogger logger)
    {
        _roleRepository = roleRepository;
        _logger = logger;
    }

    public IEnumerable<Role> GetAll()
    {
        try
        {
            return _roleRepository.GetAll();
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to retrieve roles.", ex, nameof(GetAll));
            throw new Exception("Failed to retrieve roles.", ex);
        }
    }

    public Role? GetById(Guid id)
    {
        try
        {
            return _roleRepository.GetById(id);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to retrieve role with id {id}.", ex, nameof(GetById));
            throw new Exception($"Failed to retrieve role with id {id}.", ex);
        }
    }

    public Role Create(CreateRoleRequest request)
    {
        try
        {
            var role = new Role
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Description = request.Description,
                CreatedAt = DateTime.UtcNow
            };
            return _roleRepository.Create(role);
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to create role.", ex, nameof(Create));
            throw new Exception("Failed to create role.", ex);
        }
    }

    public Role? Update(Guid id, UpdateRoleRequest request)
    {
        try
        {
            return _roleRepository.Update(id, request);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to update role with id {id}.", ex, nameof(Update));
            throw new Exception($"Failed to update role with id {id}.", ex);
        }
    }

    public bool Delete(Guid id)
    {
        try
        {
            return _roleRepository.Delete(id);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to delete role with id {id}.", ex, nameof(Delete));
            throw new Exception($"Failed to delete role with id {id}.", ex);
        }
    }
}
