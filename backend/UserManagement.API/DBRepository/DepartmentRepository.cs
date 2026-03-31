using UserManagement.API.Data;
using UserManagement.API.Logging;
using UserManagement.API.Models;

namespace UserManagement.API.DBRepository;

public class DepartmentRepository : IDepartmentRepository
{
    private readonly UserDbContext _context;
    private readonly IAppLogger _logger;

    public DepartmentRepository(UserDbContext context, IAppLogger logger)
    {
        _context = context;
        _logger = logger;
    }

    public IEnumerable<Department> GetAll()
    {
        try
        {
            return [.. _context.Departments.OrderBy(d => d.Name)];
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to retrieve departments from database.", ex, nameof(GetAll));
            throw new Exception("Failed to retrieve departments from database.", ex);
        }
    }

    public Department? GetById(Guid id)
    {
        try
        {
            return _context.Departments.FirstOrDefault(d => d.Id == id);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to retrieve department with id {id} from database.", ex, nameof(GetById));
            throw new Exception($"Failed to retrieve department with id {id} from database.", ex);
        }
    }

    public Department Create(Department department)
    {
        try
        {
            _context.Departments.Add(department);
            _context.SaveChanges();
            return department;
        }
        catch (Exception ex)
        {
            _logger.LogError("Failed to create department in database.", ex, nameof(Create));
            throw new Exception("Failed to create department in database.", ex);
        }
    }

    public Department? Update(Guid id, UpdateDepartmentRequest request)
    {
        try
        {
            var department = _context.Departments.FirstOrDefault(d => d.Id == id);
            if (department is null) return null;

            department.Name = request.Name;
            department.Description = request.Description;
            _context.SaveChanges();
            return department;
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to update department with id {id} in database.", ex, nameof(Update));
            throw new Exception($"Failed to update department with id {id} in database.", ex);
        }
    }

    public bool Delete(Guid id)
    {
        try
        {
            var department = _context.Departments.FirstOrDefault(d => d.Id == id);
            if (department is null) return false;

            _context.Departments.Remove(department);
            _context.SaveChanges();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to delete department with id {id} from database.", ex, nameof(Delete));
            throw new Exception($"Failed to delete department with id {id} from database.", ex);
        }
    }
}
