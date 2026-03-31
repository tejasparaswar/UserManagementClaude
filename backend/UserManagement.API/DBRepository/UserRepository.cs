using Microsoft.EntityFrameworkCore;
using UserManagement.API.Data;
using UserManagement.API.Logging;
using UserManagement.API.Models;

namespace UserManagement.API.DBRepository;

public class UserRepository : IUserRepository
{
    private readonly UserDbContext _context;
    private readonly IAppLogger _logger;

    public UserRepository(UserDbContext context, IAppLogger logger)
    {
        _context = context;
        _logger = logger;
    }

    public IEnumerable<User> GetAll()
    {
        try
        {
            var users = _context.Users
                .Include(u => u.Department)
                .OrderBy(u => u.CreatedAt)
                .ToList();

            foreach (var user in users)
                user.DepartmentName = user.Department?.Name;

            return users;
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to retrieve users from database.", ex, nameof(GetAll));
            throw new Exception("Failed to retrieve users from database.", ex);
        }
    }

    public User? GetById(Guid id)
    {
        try
        {
            var user = _context.Users
                .Include(u => u.Department)
                .FirstOrDefault(u => u.Id == id);

            if (user != null)
                user.DepartmentName = user.Department?.Name;

            return user;
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to retrieve user with id {id} from database.", ex, nameof(GetById));
            throw new Exception($"Failed to retrieve user with id {id} from database.", ex);
        }
    }

    public User Create(User user)
    {
        try
        {
            _context.Users.Add(user);
            _context.SaveChanges();
            return user;
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to create user in database.", ex, nameof(Create));
            throw new Exception("Failed to create user in database.", ex);
        }
    }

    public User? Update(Guid id, UpdateUserRequest request)
    {
        try
        {
            var user = _context.Users.FirstOrDefault(u => u.Id == id);
            if (user is null) return null;

            user.FirstName = request.FirstName;
            user.LastName = request.LastName;
            user.Email = request.Email;
            user.Role = request.Role;
            user.IsActive = request.IsActive;
            user.DepartmentId = request.DepartmentId;
            _context.SaveChanges();
            return user;
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to update user with id {id} in database.", ex, nameof(Update));
            throw new Exception($"Failed to update user with id {id} in database.", ex);
        }
    }

    public bool Delete(Guid id)
    {
        try
        {
            var user = _context.Users.FirstOrDefault(u => u.Id == id);
            if (user is null) return false;

            _context.Users.Remove(user);
            _context.SaveChanges();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to delete user with id {id} from database.", ex, nameof(Delete));
            throw new Exception($"Failed to delete user with id {id} from database.", ex);
        }
    }

    public void DeleteAll()
    {
        try
        {
            _context.Users.RemoveRange(_context.Users);
            _context.SaveChanges();
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to delete all users from database.", ex, nameof(DeleteAll));
            throw new Exception("Failed to delete all users from database.", ex);
        }
    }
}
