using Microsoft.AspNetCore.Mvc;
using Moq;
using NUnit.Framework;
using UserManagement.API.Controllers;
using UserManagement.API.Models;
using UserManagement.API.Services;

namespace UserManagement.API.Tests;

[TestFixture]
public class UsersControllerTests
{
    private Mock<IUserService> _mockService = null!;
    private UsersController _controller = null!;

    [SetUp]
    public void SetUp()
    {
        _mockService = new Mock<IUserService>();
        _controller = new UsersController(_mockService.Object);
    }

    // ── GetAll ────────────────────────────────────────────────────────────────

    [Test]
    public void GetAll_ReturnsOk_WithUserList()
    {
        var users = new List<User>
        {
            new() { Id = Guid.NewGuid(), FirstName = "Alice", LastName = "Johnson", Email = "alice@example.com", Role = "Admin" },
            new() { Id = Guid.NewGuid(), FirstName = "Bob",   LastName = "Smith",   Email = "bob@example.com",   Role = "User" }
        };
        _mockService.Setup(s => s.GetAll()).Returns(users);

        var result = _controller.GetAll() as OkObjectResult;

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.StatusCode, Is.EqualTo(200));
        Assert.That(result.Value, Is.EqualTo(users));
    }

    [Test]
    public void GetAll_ReturnsOk_WithEmptyList()
    {
        _mockService.Setup(s => s.GetAll()).Returns(new List<User>());

        var result = _controller.GetAll() as OkObjectResult;

        Assert.That(result, Is.Not.Null);
        Assert.That((result!.Value as IEnumerable<User>)!.Count(), Is.EqualTo(0));
    }

    // ── GetById ───────────────────────────────────────────────────────────────

    [Test]
    public void GetById_ExistingId_ReturnsOkWithUser()
    {
        var id = Guid.NewGuid();
        var user = new User { Id = id, FirstName = "Alice", LastName = "Johnson", Email = "alice@example.com", Role = "Admin" };
        _mockService.Setup(s => s.GetById(id)).Returns(user);

        var result = _controller.GetById(id) as OkObjectResult;

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.StatusCode, Is.EqualTo(200));
        Assert.That(result.Value, Is.EqualTo(user));
    }

    [Test]
    public void GetById_NonExistingId_ReturnsNotFound()
    {
        _mockService.Setup(s => s.GetById(It.IsAny<Guid>())).Returns((User?)null);

        var result = _controller.GetById(Guid.NewGuid());

        Assert.That(result, Is.InstanceOf<NotFoundResult>());
    }

    // ── Create ────────────────────────────────────────────────────────────────

    [Test]
    public void Create_ValidRequest_ReturnsCreatedAtAction()
    {
        var request = new CreateUserRequest { FirstName = "Carol", LastName = "White", Email = "carol@example.com", Role = "Viewer" };
        var createdUser = new User { Id = Guid.NewGuid(), FirstName = "Carol", LastName = "White", Email = "carol@example.com", Role = "Viewer" };
        _mockService.Setup(s => s.Create(request)).Returns(createdUser);

        var result = _controller.Create(request) as CreatedAtActionResult;

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.StatusCode, Is.EqualTo(201));
        Assert.That(result.Value, Is.EqualTo(createdUser));
        Assert.That(result.ActionName, Is.EqualTo(nameof(_controller.GetById)));
    }

    [Test]
    public void Create_SetsCorrectRouteId()
    {
        var request = new CreateUserRequest { FirstName = "Carol", LastName = "White", Email = "carol@example.com", Role = "Viewer" };
        var createdUser = new User { Id = Guid.NewGuid(), FirstName = "Carol", LastName = "White", Email = "carol@example.com", Role = "Viewer" };
        _mockService.Setup(s => s.Create(request)).Returns(createdUser);

        var result = _controller.Create(request) as CreatedAtActionResult;

        Assert.That(result!.RouteValues!["id"], Is.EqualTo(createdUser.Id));
    }

    // ── Update ────────────────────────────────────────────────────────────────

    [Test]
    public void Update_ExistingId_ReturnsOkWithUpdatedUser()
    {
        var id = Guid.NewGuid();
        var request = new UpdateUserRequest { FirstName = "Alice", LastName = "Updated", Email = "alice@example.com", Role = "Admin", IsActive = true };
        var updated = new User { Id = id, FirstName = "Alice", LastName = "Updated", Email = "alice@example.com", Role = "Admin" };
        _mockService.Setup(s => s.Update(id, request)).Returns(updated);

        var result = _controller.Update(id, request) as OkObjectResult;

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.StatusCode, Is.EqualTo(200));
        Assert.That(result.Value, Is.EqualTo(updated));
    }

    [Test]
    public void Update_NonExistingId_ReturnsNotFound()
    {
        _mockService.Setup(s => s.Update(It.IsAny<Guid>(), It.IsAny<UpdateUserRequest>())).Returns((User?)null);

        var result = _controller.Update(Guid.NewGuid(), new UpdateUserRequest());

        Assert.That(result, Is.InstanceOf<NotFoundResult>());
    }

    // ── Delete (single) ───────────────────────────────────────────────────────

    [Test]
    public void Delete_ExistingId_ReturnsNoContent()
    {
        var id = Guid.NewGuid();
        _mockService.Setup(s => s.Delete(id)).Returns(true);

        var result = _controller.Delete(id);

        Assert.That(result, Is.InstanceOf<NoContentResult>());
    }

    [Test]
    public void Delete_NonExistingId_ReturnsNotFound()
    {
        _mockService.Setup(s => s.Delete(It.IsAny<Guid>())).Returns(false);

        var result = _controller.Delete(Guid.NewGuid());

        Assert.That(result, Is.InstanceOf<NotFoundResult>());
    }

    // ── DeleteAll ─────────────────────────────────────────────────────────────

    [Test]
    public void DeleteAll_ReturnsNoContent()
    {
        _mockService.Setup(s => s.DeleteAll());

        var result = _controller.DeleteAll();

        Assert.That(result, Is.InstanceOf<NoContentResult>());
    }

    [Test]
    public void DeleteAll_CallsServiceDeleteAll_Once()
    {
        _mockService.Setup(s => s.DeleteAll());

        _controller.DeleteAll();

        _mockService.Verify(s => s.DeleteAll(), Times.Once);
    }
}
