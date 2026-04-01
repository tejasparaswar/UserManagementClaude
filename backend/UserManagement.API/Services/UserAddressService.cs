using UserManagement.API.DBRepository;
using UserManagement.API.Logging;
using UserManagement.API.Models;

namespace UserManagement.API.Services;

public class UserAddressService : IUserAddressService
{
    private readonly IUserAddressRepository _addressRepository;
    private readonly IAppLogger _logger;

    public UserAddressService(IUserAddressRepository addressRepository, IAppLogger logger)
    {
        _addressRepository = addressRepository;
        _logger = logger;
    }

    public UserAddress? GetByUserId(Guid userId)
    {
        try
        {
            return _addressRepository.GetByUserId(userId);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to retrieve address for user {userId}.", ex, nameof(GetByUserId));
            throw new Exception($"Failed to retrieve address for user {userId}.", ex);
        }
    }

    public UserAddress Upsert(Guid userId, UpsertUserAddressRequest request)
    {
        try
        {
            return _addressRepository.Upsert(userId, request);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to save address for user {userId}.", ex, nameof(Upsert));
            throw new Exception($"Failed to save address for user {userId}.", ex);
        }
    }
}
