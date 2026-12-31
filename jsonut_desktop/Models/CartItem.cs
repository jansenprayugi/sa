namespace jsonut_desktop.Models;

public sealed class CartItem
{
    public Product Product { get; init; } = new();
    public int Quantity { get; set; } = 1;
    public decimal Subtotal => Product.Price * Quantity;
}