using UserManagement.API.Models;

namespace UserManagement.API.DBRepository;

public interface IDepartmentRepository
{
    IEnumerable<Department> GetAll();
    Department? GetById(Guid id);
    Department Create(Department department);
    Department? Update(Guid id, UpdateDepartmentRequest request);
    bool Delete(Guid id);
}
