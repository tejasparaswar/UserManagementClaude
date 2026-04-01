using Microsoft.AspNetCore.Mvc;
using UserManagement.API.Services;

namespace UserManagement.API.Controllers;

[ApiController]
[Route("api/users/{userId:guid}/documents")]
public class UserDocumentsController : ControllerBase
{
    private readonly IUserDocumentService _documentService;
    private readonly IUserService _userService;

    private static readonly HashSet<string> AllowedContentTypes =
    [
        "application/pdf",
        "image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "text/plain"
    ];

    private const long MaxFileSizeBytes = 10 * 1024 * 1024; // 10 MB

    public UserDocumentsController(IUserDocumentService documentService, IUserService userService)
    {
        _documentService = documentService;
        _userService = userService;
    }

    [HttpGet]
    public IActionResult GetAll(Guid userId)
    {
        try
        {
            if (_userService.GetById(userId) is null) return NotFound("User not found.");
            return Ok(_documentService.GetByUserId(userId));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ex.Message);
        }
    }

    [HttpPost]
    public async Task<IActionResult> Upload(Guid userId, IFormFile file)
    {
        try
        {
            if (_userService.GetById(userId) is null) return NotFound("User not found.");
            if (file is null || file.Length == 0) return BadRequest("No file provided.");
            if (file.Length > MaxFileSizeBytes) return BadRequest("File exceeds maximum size of 10 MB.");

            var contentType = file.ContentType?.ToLower() ?? string.Empty;
            if (!AllowedContentTypes.Contains(contentType))
                return BadRequest("File type not allowed.");

            using var ms = new MemoryStream();
            await file.CopyToAsync(ms);
            var document = _documentService.Upload(userId, file.FileName, contentType, ms.ToArray());

            return Ok(new
            {
                document.Id,
                document.UserId,
                document.FileName,
                document.ContentType,
                document.FileSize,
                document.UploadedAt
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, ex.Message);
        }
    }

    [HttpGet("{docId:guid}/file")]
    public IActionResult GetFile(Guid userId, Guid docId)
    {
        try
        {
            if (_userService.GetById(userId) is null) return NotFound("User not found.");
            var doc = _documentService.GetById(docId);
            if (doc is null || doc.UserId != userId) return NotFound("Document not found.");

            return File(doc.FileData, doc.ContentType, doc.FileName);
        }
        catch (Exception ex)
        {
            return StatusCode(500, ex.Message);
        }
    }

    [HttpDelete("{docId:guid}")]
    public IActionResult Delete(Guid userId, Guid docId)
    {
        try
        {
            if (_userService.GetById(userId) is null) return NotFound("User not found.");
            var doc = _documentService.GetById(docId);
            if (doc is null || doc.UserId != userId) return NotFound("Document not found.");
            return _documentService.Delete(docId) ? NoContent() : NotFound();
        }
        catch (Exception ex)
        {
            return StatusCode(500, ex.Message);
        }
    }
}
