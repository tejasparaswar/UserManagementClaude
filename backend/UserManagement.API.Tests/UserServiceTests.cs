using Moq;
using NUnit.Framework;
using UserManagement.API.DBRepository;
using UserManagement.API.Models;
using UserManagement.API.Services;

namespace UserManagement.API.Tests;

[TestFixture]
public class UserServiceTests
{
    private Mock<IUserRepository> _mockRepo = null!;
    private UserService _service = null!;

    private static readonly List<User> SeededUsers =
    [
        new() { Id = Guid.NewGuid(), FirstName = "Alice", LastName = "Johnson", Email = "alice@example.com", Role = "Admin",   IsActive = true,  CreatedAt = DateTime.UtcNow.AddDays(-10) },
        new() { Id = Guid.NewGuid(), FirstName = "Bob",   LastName = "Smith",   Email = "bob@example.com",   Role = "User",    IsActive = true,  CreatedAt = DateTime.UtcNow.AddDays(-7)  },
        new() { Id = Guid.NewGuid(), FirstName = "Carol", LastName = "White",   Email = "carol@example.com", Role = "Viewer",  IsActive = false, CreatedAt = DateTime.UtcNow.AddDays(-3)  },
    ];

    [SetUp]
    public void SetUp()
    {
        _mockRepo = new Mock<IUserRepository>();
        _mockRepo.Setup(r => r.GetAll()).Returns(SeededUsers);
        _mockRepo.Setup(r => r.Create(It.IsAny<User>())).Returns<User>(u => u);
        _service = new UserService(_mockRepo.Object);
    }

    // ── GetAll ────────────────────────────────────────────────────────────────

    [Test]
    public void GetAll_DelegatesToRepository()
    {
        _service.GetAll();

        _mockRepo.Verify(r => r.GetAll(), Times.Once);
    }

    [Test]
    public void GetAll_ReturnsUsersFromRepository()
    {
        var users = _service.GetAll().ToList();

        Assert.That(users, Has.Count.EqualTo(3));
        Assert.That(users, Is.EqualTo(SeededUsers));
    }

    // ── GetById ───────────────────────────────────────────────────────────────

    [Test]
    public void GetById_ExistingId_ReturnsUser()
    {
        var created = _service.Create(new CreateUserRequest { FirstName = "Alice", LastName = "Johnson", Email = "alice@example.com", Role = "Admin" });

        var user = _service.GetById(created.Id);

        Assert.That(user, Is.Not.Null);
        Assert.That(user!.Id, Is.EqualTo(created.Id));
    }

    [Test]
    public void GetById_NonExistingId_ReturnsNull()
    {
        var user = _service.GetById(Guid.NewGuid());

        Assert.That(user, Is.Null);
    }

    // ── Create ────────────────────────────────────────────────────────────────

    [Test]
    public void Create_AddsUserToStore_AndReturnsIt()
    {
        var request = new CreateUserRequest { FirstName = "Dave", LastName = "Lee", Email = "dave@example.com", Role = "User" };

        var created = _service.Create(request);

        Assert.That(created.Id, Is.Not.EqualTo(Guid.Empty));
        Assert.That(created.FirstName, Is.EqualTo("Dave"));
        Assert.That(created.Email, Is.EqualTo("dave@example.com"));
        Assert.That(created.IsActive, Is.True);
    }

    [Test]
    public void Create_PersistsToRepository()
    {
        var request = new CreateUserRequest { FirstName = "Dave", LastName = "Lee", Email = "dave@example.com", Role = "User" };

        _service.Create(request);

        _mockRepo.Verify(r => r.Create(It.Is<User>(u => u.Email == "dave@example.com")), Times.Once);
    }

    [Test]
    public void Create_CallsRepositoryCreate()
    {
        var request = new CreateUserRequest { FirstName = "Dave", LastName = "Lee", Email = "dave@example.com", Role = "User" };

        _service.Create(request);

        _mockRepo.Verify(r => r.Create(It.IsAny<User>()), Times.Once);
    }

    // ── Update ────────────────────────────────────────────────────────────────

    [Test]
    public void Update_ExistingId_UpdatesAndReturnsUser()
    {
        var created = _service.Create(new CreateUserRequest { FirstName = "Alice", LastName = "Johnson", Email = "alice@example.com", Role = "Admin" });
        var request = new UpdateUserRequest { FirstName = "Updated", LastName = "Name", Email = "updated@example.com", Role = "Admin", IsActive = false };

        var result = _service.Update(created.Id, request);

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.FirstName, Is.EqualTo("Updated"));
        Assert.That(result.IsActive, Is.False);
    }

    [Test]
    public void Update_NonExistingId_ReturnsNull()
    {
        var result = _service.Update(Guid.NewGuid(), new UpdateUserRequest());

        Assert.That(result, Is.Null);
    }

    // ── Delete (single) ───────────────────────────────────────────────────────

    [Test]
    public void Delete_ExistingId_ReturnsTrueAndRemovesUser()
    {
        var created = _service.Create(new CreateUserRequest { FirstName = "Alice", LastName = "Johnson", Email = "alice@example.com", Role = "Admin" });

        var result = _service.Delete(created.Id);

        Assert.That(result, Is.True);
        Assert.That(_service.GetById(created.Id), Is.Null);
    }

    [Test]
    public void Delete_NonExistingId_ReturnsFalse()
    {
        var result = _service.Delete(Guid.NewGuid());

        Assert.That(result, Is.False);
    }

    // ── DeleteAll ─────────────────────────────────────────────────────────────

    [Test]
    public void DeleteAll_ClearsAllUsers()
    {
        _mockRepo.Setup(r => r.GetAll()).Returns(new List<User>());

        _service.DeleteAll();

        Assert.That(_service.GetAll(), Is.Empty);
    }

    [Test]
    public void DeleteAll_CallsRepositoryDeleteAll()
    {
        _service.DeleteAll();

        _mockRepo.Verify(r => r.DeleteAll(), Times.Once);
    }
}
