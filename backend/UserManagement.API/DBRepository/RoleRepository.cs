using UserManagement.API.Data;
using UserManagement.API.Logging;
using UserManagement.API.Models;

namespace UserManagement.API.DBRepository;

public class RoleRepository : IRoleRepository
{
    private readonly UserDbContext _context;
    private readonly IAppLogger _logger;

    public RoleRepository(UserDbContext context, IAppLogger logger)
    {
        _context = context;
        _logger = logger;
    }

    public IEnumerable<Role> GetAll()
    {
        try
        {
            return [.. _context.Roles.OrderBy(r => r.Name)];
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to retrieve roles from database.", ex, nameof(GetAll));
            throw new Exception("Failed to retrieve roles from database.", ex);
        }
    }

    public Role? GetById(Guid id)
    {
        try
        {
            return _context.Roles.FirstOrDefault(r => r.Id == id);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to retrieve role with id {id} from database.", ex, nameof(GetById));
            throw new Exception($"Failed to retrieve role with id {id} from database.", ex);
        }
    }

    public Role Create(Role role)
    {
        try
        {
            _context.Roles.Add(role);
            _context.SaveChanges();
            return role;
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to create role in database.", ex, nameof(Create));
            throw new Exception("Failed to create role in database.", ex);
        }
    }

    public Role? Update(Guid id, UpdateRoleRequest request)
    {
        try
        {
            var role = _context.Roles.FirstOrDefault(r => r.Id == id);
            if (role is null) return null;

            role.Name = request.Name;
            role.Description = request.Description;
            _context.SaveChanges();
            return role;
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to update role with id {id} in database.", ex, nameof(Update));
            throw new Exception($"Failed to update role with id {id} in database.", ex);
        }
    }

    public bool Delete(Guid id)
    {
        try
        {
            var role = _context.Roles.FirstOrDefault(r => r.Id == id);
            if (role is null) return false;

            _context.Roles.Remove(role);
            _context.SaveChanges();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to delete role with id {id} from database.", ex, nameof(Delete));
            throw new Exception($"Failed to delete role with id {id} from database.", ex);
        }
    }
}
