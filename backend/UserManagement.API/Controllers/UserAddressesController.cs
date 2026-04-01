using Microsoft.AspNetCore.Mvc;
using UserManagement.API.Models;
using UserManagement.API.Services;

namespace UserManagement.API.Controllers;

[ApiController]
[Route("api/users/{userId:guid}/address")]
public class UserAddressesController : ControllerBase
{
    private readonly IUserAddressService _addressService;
    private readonly IUserService _userService;

    public UserAddressesController(IUserAddressService addressService, IUserService userService)
    {
        _addressService = addressService;
        _userService = userService;
    }

    [HttpGet]
    public IActionResult Get(Guid userId)
    {
        try
        {
            var user = _userService.GetById(userId);
            if (user is null) return NotFound("User not found.");

            var address = _addressService.GetByUserId(userId);
            return Ok(address);
        }
        catch (Exception ex)
        {
            return StatusCode(500, ex.Message);
        }
    }

    [HttpPut]
    public IActionResult Upsert(Guid userId, [FromBody] UpsertUserAddressRequest request)
    {
        try
        {
            var user = _userService.GetById(userId);
            if (user is null) return NotFound("User not found.");

            var address = _addressService.Upsert(userId, request);
            return Ok(address);
        }
        catch (Exception ex)
        {
            return StatusCode(500, ex.Message);
        }
    }
}
