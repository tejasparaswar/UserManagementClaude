using UserManagement.API.DBRepository;
using UserManagement.API.Logging;
using UserManagement.API.Models;

namespace UserManagement.API.Services;

public class DepartmentService : IDepartmentService
{
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IAppLogger _logger;

    public DepartmentService(IDepartmentRepository departmentRepository, IAppLogger logger)
    {
        _departmentRepository = departmentRepository;
        _logger = logger;
    }

    public IEnumerable<Department> GetAll()
    {
        try
        {
            return _departmentRepository.GetAll();
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to retrieve departments.", ex, nameof(GetAll));
            throw new Exception("Failed to retrieve departments.", ex);
        }
    }

    public Department? GetById(Guid id)
    {
        try
        {
            return _departmentRepository.GetById(id);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to retrieve department with id {id}.", ex, nameof(GetById));
            throw new Exception($"Failed to retrieve department with id {id}.", ex);
        }
    }

    public Department Create(CreateDepartmentRequest request)
    {
        try
        {
            var department = new Department
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Description = request.Description,
                CreatedAt = DateTime.UtcNow
            };
            return _departmentRepository.Create(department);
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to create department.", ex, nameof(Create));
            throw new Exception("Failed to create department.", ex);
        }
    }

    public Department? Update(Guid id, UpdateDepartmentRequest request)
    {
        try
        {
            return _departmentRepository.Update(id, request);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to update department with id {id}.", ex, nameof(Update));
            throw new Exception($"Failed to update department with id {id}.", ex);
        }
    }

    public bool Delete(Guid id)
    {
        try
        {
            return _departmentRepository.Delete(id);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to delete department with id {id}.", ex, nameof(Delete));
            throw new Exception($"Failed to delete department with id {id}.", ex);
        }
    }
}
