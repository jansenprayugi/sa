using System.Text.Json.Serialization;

namespace jsonut_desktop.Models;

public sealed class OfflineTransactionRequest
{
    [JsonPropertyName("payment_method")]
    public string PaymentMethod { get; set; } = "tunai";

    public List<OfflineTransactionItem> Items { get; set; } = [];
}

public sealed class OfflineTransactionItem
{
    [JsonPropertyName("product_id")]
    public int ProductId { get; set; }

    public int Quantity { get; set; }
}

public sealed class OfflineTransactionResult
{
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("total_amount")]
    public decimal TotalAmount { get; set; }

    [JsonPropertyName("subtotal")]
    public decimal Subtotal { get; set; }

    [JsonPropertyName("discount_amount")]
    public decimal DiscountAmount { get; set; }

    [JsonPropertyName("payment_method")]
    public string PaymentMethod { get; set; } = string.Empty;

    public string Status { get; set; } = string.Empty;
}