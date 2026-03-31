using UserManagement.API.DBRepository;
using UserManagement.API.Logging;
using UserManagement.API.Models;

namespace UserManagement.API.Services;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    private readonly IAppLogger _logger;

    public UserService(IUserRepository userRepository, IAppLogger logger)
    {
        _userRepository = userRepository;
        _logger = logger;
    }

    public IEnumerable<User> GetAll()
    {
        try
        {
            return _userRepository.GetAll();
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to retrieve users.", ex, nameof(GetAll));
            throw new Exception("Failed to retrieve users.", ex);
        }
    }

    public User? GetById(Guid id)
    {
        try
        {
            return _userRepository.GetById(id);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to retrieve user with id {id}.", ex, nameof(GetById));
            throw new Exception($"Failed to retrieve user with id {id}.", ex);
        }
    }

    public User Create(CreateUserRequest request)
    {
        try
        {
            var user = new User
            {
                Id = Guid.NewGuid(),
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email,
                Role = request.Role,
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                DepartmentId = request.DepartmentId
            };
            return _userRepository.Create(user);
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to create user.", ex, nameof(Create));
            throw new Exception("Failed to create user.", ex);
        }
    }

    public User? Update(Guid id, UpdateUserRequest request)
    {
        try
        {
            return _userRepository.Update(id, request);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to update user with id {id}.", ex, nameof(Update));
            throw new Exception($"Failed to update user with id {id}.", ex);
        }
    }

    public bool Delete(Guid id)
    {
        try
        {
            return _userRepository.Delete(id);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to delete user with id {id}.", ex, nameof(Delete));
            throw new Exception($"Failed to delete user with id {id}.", ex);
        }
    }

    public void DeleteAll()
    {
        try
        {
            _userRepository.DeleteAll();
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to delete all users.", ex, nameof(DeleteAll));
            throw new Exception("Failed to delete all users.", ex);
        }
    }
}
