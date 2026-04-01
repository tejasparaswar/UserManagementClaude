using UserManagement.API.Data;
using UserManagement.API.Logging;
using UserManagement.API.Models;

namespace UserManagement.API.DBRepository;

public class UserAddressRepository : IUserAddressRepository
{
    private readonly UserDbContext _context;
    private readonly IAppLogger _logger;

    public UserAddressRepository(UserDbContext context, IAppLogger logger)
    {
        _context = context;
        _logger = logger;
    }

    public UserAddress? GetByUserId(Guid userId)
    {
        try
        {
            return _context.UserAddresses.FirstOrDefault(a => a.UserId == userId);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to retrieve address for user {userId} from database.", ex, nameof(GetByUserId));
            throw new Exception($"Failed to retrieve address for user {userId} from database.", ex);
        }
    }

    public UserAddress Upsert(Guid userId, UpsertUserAddressRequest request)
    {
        try
        {
            var address = _context.UserAddresses.FirstOrDefault(a => a.UserId == userId);
            if (address is null)
            {
                address = new UserAddress { Id = Guid.NewGuid(), UserId = userId };
                _context.UserAddresses.Add(address);
            }

            address.FullAddress = request.FullAddress;
            address.City = request.City;
            address.Country = request.Country;
            address.UpdatedAt = DateTime.UtcNow;

            _context.SaveChanges();
            return address;
        }
        catch (Exception ex)
        {
            _logger.LogError($"Failed to upsert address for user {userId} in database.", ex, nameof(Upsert));
            throw new Exception($"Failed to upsert address for user {userId} in database.", ex);
        }
    }
}
