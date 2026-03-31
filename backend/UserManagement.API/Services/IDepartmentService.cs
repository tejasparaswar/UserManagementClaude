using UserManagement.API.Models;

namespace UserManagement.API.Services;

public interface IDepartmentService
{
    IEnumerable<Department> GetAll();
    Department? GetById(Guid id);
    Department Create(CreateDepartmentRequest request);
    Department? Update(Guid id, UpdateDepartmentRequest request);
    bool Delete(Guid id);
}
