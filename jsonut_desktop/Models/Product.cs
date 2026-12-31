using System.Text.Json.Serialization;

namespace jsonut_desktop.Models;

public sealed class Product
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Stock { get; set; }

    [JsonPropertyName("image")]
    public string? Image { get; set; }
}