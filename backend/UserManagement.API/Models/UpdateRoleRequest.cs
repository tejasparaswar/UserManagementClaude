using System.ComponentModel.DataAnnotations;

namespace UserManagement.API.Models;

public class UpdateRoleRequest
{
    [Required]
    [MaxLength(50)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Description { get; set; }
}
