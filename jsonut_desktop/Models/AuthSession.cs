using System.Text.Json.Serialization;

namespace jsonut_desktop.Models;

public sealed class AuthSession
{
    public string Token { get; set; } = string.Empty;
    public AuthUser User { get; set; } = new();
}

public sealed class AuthUser
{
    public int Id { get; set; }

    [JsonPropertyName("full_name")]
    public string FullName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
}