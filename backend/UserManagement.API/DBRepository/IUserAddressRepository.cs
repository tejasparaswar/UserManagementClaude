using UserManagement.API.Models;

namespace UserManagement.API.DBRepository;

public interface IUserAddressRepository
{
    UserAddress? GetByUserId(Guid userId);
    UserAddress Upsert(Guid userId, UpsertUserAddressRequest request);
}
