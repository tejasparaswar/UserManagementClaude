using System.ComponentModel.DataAnnotations;

namespace UserManagement.API.Models;

public class UpsertUserAddressRequest
{
    [Required]
    [MaxLength(500)]
    public string FullAddress { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string City { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Country { get; set; } = string.Empty;
}
