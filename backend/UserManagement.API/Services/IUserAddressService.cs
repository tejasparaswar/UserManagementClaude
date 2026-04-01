using UserManagement.API.Models;

namespace UserManagement.API.Services;

public interface IUserAddressService
{
    UserAddress? GetByUserId(Guid userId);
    UserAddress Upsert(Guid userId, UpsertUserAddressRequest request);
}
