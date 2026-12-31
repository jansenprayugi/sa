using jsonut_desktop.Models;
using jsonut_desktop.Services;

namespace jsonut_desktop;

public partial class MainForm : Form
{
    private readonly ApiClient _api;
    private readonly string _token;
    private readonly string _cashierName;
    private readonly BindingSource _productSource = new();
    private readonly BindingSource _cartSource = new();
    private readonly List<Product> _products = [];
    private readonly List<CartItem> _cart = [];
    private bool _loading;

    public MainForm(string serverUrl, AuthSession session)
    {
        InitializeComponent();
        _api = new ApiClient(serverUrl);
        _token = session.Token;
        _cashierName = session.User.FullName;
        lblCashier.Text = $"Kasir: {_cashierName}";
        cmbPaymentMethod.SelectedIndex = 0;

        dgvProducts.DataSource = _productSource;
        dgvCart.DataSource = _cartSource;

        Load += MainForm_Load;
        btnRefresh.Click += async (_, _) => await LoadProductsAsync();
        btnSearch.Click += (_, _) => ApplyProductSearch();
        txtSearch.KeyDown += (_, e) =>
        {
            if (e.KeyCode == Keys.Enter)
            {
                ApplyProductSearch();
                e.SuppressKeyPress = true;
            }
        };
        btnAddToCart.Click += (_, _) => AddSelectedProduct();
        dgvProducts.CellDoubleClick += (_, e) =>
        {
            if (e.RowIndex >= 0) AddSelectedProduct();
        };
        btnIncrease.Click += (_, _) => ChangeSelectedQuantity(1);
        btnDecrease.Click += (_, _) => ChangeSelectedQuantity(-1);
        btnRemove.Click += (_, _) => RemoveSelectedCartItem();
        btnClearCart.Click += (_, _) => ClearCart();
        btnCheckout.Click += async (_, _) => await CheckoutAsync();
        FormClosed += (_, _) => _api.Dispose();
    }

    private async void MainForm_Load(object? sender, EventArgs e)
    {
        ConfigureGrids();
        await LoadProductsAsync();
    }

    private void ConfigureGrids()
    {
        dgvProducts.AutoGenerateColumns = false;
        dgvProducts.Columns.Clear();
        dgvProducts.Columns.Add(new DataGridViewTextBoxColumn { DataPropertyName = "Id", HeaderText = "ID", Width = 48 });
        dgvProducts.Columns.Add(new DataGridViewTextBoxColumn { DataPropertyName = "Name", HeaderText = "Nama Produk", AutoSizeMode = DataGridViewAutoSizeColumnMode.Fill, MinimumWidth = 150 });
        dgvProducts.Columns.Add(new DataGridViewTextBoxColumn { DataPropertyName = "Price", HeaderText = "Harga", Width = 112, DefaultCellStyle = new DataGridViewCellStyle { Format = "C0", FormatProvider = new System.Globalization.CultureInfo("id-ID") } });
        dgvProducts.Columns.Add(new DataGridViewTextBoxColumn { DataPropertyName = "Stock", HeaderText = "Stok", Width = 62 });

        dgvCart.AutoGenerateColumns = false;
        dgvCart.Columns.Clear();
        dgvCart.Columns.Add(new DataGridViewTextBoxColumn { DataPropertyName = "ProductName", HeaderText = "Produk", AutoSizeMode = DataGridViewAutoSizeColumnMode.Fill, MinimumWidth = 110 });
        dgvCart.Columns.Add(new DataGridViewTextBoxColumn { DataPropertyName = "UnitPrice", HeaderText = "Harga", Width = 92, DefaultCellStyle = new DataGridViewCellStyle { Format = "C0", FormatProvider = new System.Globalization.CultureInfo("id-ID") } });
        dgvCart.Columns.Add(new DataGridViewTextBoxColumn { DataPropertyName = "Quantity", HeaderText = "Qty", Width = 48 });
        dgvCart.Columns.Add(new DataGridViewTextBoxColumn { DataPropertyName = "Subtotal", HeaderText = "Subtotal", Width = 112, DefaultCellStyle = new DataGridViewCellStyle { Format = "C0", FormatProvider = new System.Globalization.CultureInfo("id-ID") } });
    }

    private async Task LoadProductsAsync()
    {
        if (_loading) return;
        _loading = true;
        btnRefresh.Enabled = false;
        lblConnection.Text = "Menghubungkan ke server...";
        try
        {
            var products = await _api.GetProductsAsync(_token);
            _products.Clear();
            _products.AddRange(products);
            ApplyProductSearch();
            lblConnection.Text = $"Terhubung • {_products.Count} produk";
            lblConnection.ForeColor = Color.FromArgb(226, 239, 219);
            UpdateCartDisplay();
        }
        catch (HttpRequestException ex)
        {
            lblConnection.Text = "Koneksi server bermasalah";
            lblConnection.ForeColor = Color.FromArgb(255, 220, 210);
            MessageBox.Show(ex.Message, "Gagal memuat produk", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
        catch (Exception ex)
        {
            lblConnection.Text = "Gagal memuat data";
            MessageBox.Show(ex.Message, "Kesalahan", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
        finally
        {
            _loading = false;
            btnRefresh.Enabled = true;
        }
    }

    private void ApplyProductSearch()
    {
        var keyword = txtSearch.Text.Trim();
        var filtered = string.IsNullOrWhiteSpace(keyword)
            ? _products
            : _products.Where(p => p.Name.Contains(keyword, StringComparison.OrdinalIgnoreCase)).ToList();

        _productSource.DataSource = filtered.Select(p => new ProductRow(p)).ToList();
        dgvProducts.ClearSelection();
    }

    private void AddSelectedProduct()
    {
        if (dgvProducts.CurrentRow?.DataBoundItem is not ProductRow row) return;
        var product = _products.FirstOrDefault(p => p.Id == row.Id);
        if (product is null) return;

        var existing = _cart.FirstOrDefault(x => x.Product.Id == product.Id);
        if (existing is not null)
        {
            if (existing.Quantity >= product.Stock)
            {
                MessageBox.Show($"Stok {product.Name} hanya {product.Stock}.", "Stok tidak cukup",
                    MessageBoxButtons.OK, MessageBoxIcon.Information);
                return;
            }
            existing.Quantity++;
        }
        else
        {
            if (product.Stock <= 0)
            {
                MessageBox.Show("Produk sedang habis.", "Stok habis", MessageBoxButtons.OK, MessageBoxIcon.Information);
                return;
            }
            _cart.Add(new CartItem { Product = product, Quantity = 1 });
        }

        UpdateCartDisplay();
    }

    private void ChangeSelectedQuantity(int change)
    {
        if (dgvCart.CurrentRow?.DataBoundItem is not CartRow row) return;
        var item = _cart.FirstOrDefault(x => x.Product.Id == row.ProductId);
        if (item is null) return;

        var nextQuantity = item.Quantity + change;
        if (nextQuantity <= 0)
        {
            _cart.Remove(item);
        }
        else if (nextQuantity > item.Product.Stock)
        {
            MessageBox.Show($"Stok {item.Product.Name} hanya {item.Product.Stock}.", "Stok tidak cukup",
                MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }
        else
        {
            item.Quantity = nextQuantity;
        }

        UpdateCartDisplay();
    }

    private void RemoveSelectedCartItem()
    {
        if (dgvCart.CurrentRow?.DataBoundItem is not CartRow row) return;
        _cart.RemoveAll(x => x.Product.Id == row.ProductId);
        UpdateCartDisplay();
    }

    private void ClearCart()
    {
        if (_cart.Count == 0) return;
        if (MessageBox.Show("Kosongkan seluruh keranjang?", "Konfirmasi",
            MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) return;
        _cart.Clear();
        UpdateCartDisplay();
    }

    private void UpdateCartDisplay()
    {
        _cartSource.DataSource = null;
        _cartSource.DataSource = _cart.Select(x => new CartRow(x)).ToList();
        var total = _cart.Sum(x => x.Subtotal);
        lblItemCount.Text = $"{_cart.Sum(x => x.Quantity)} item";
        lblTotal.Text = total.ToString("C0", new System.Globalization.CultureInfo("id-ID"));
        btnCheckout.Enabled = _cart.Count > 0;
    }

    private async Task CheckoutAsync()
    {
        if (_cart.Count == 0) return;
        if (cmbPaymentMethod.SelectedItem is not string paymentMethod) return;

        var total = _cart.Sum(x => x.Subtotal);
        var confirmation = MessageBox.Show(
            $"Total pembayaran: {total.ToString("C0", new System.Globalization.CultureInfo("id-ID"))}\nMetode: {paymentMethod}\n\nSelesaikan transaksi ini?",
            "Konfirmasi pembayaran",
            MessageBoxButtons.YesNo,
            MessageBoxIcon.Question);

        if (confirmation != DialogResult.Yes) return;

        btnCheckout.Enabled = false;
        btnCheckout.Text = "MEMPROSES...";
        try
        {
            var request = new OfflineTransactionRequest
            {
                PaymentMethod = paymentMethod,
                Items = _cart.Select(x => new OfflineTransactionItem
                {
                    ProductId = x.Product.Id,
                    Quantity = x.Quantity
                }).ToList()
            };

            var result = await _api.CreateOfflineTransactionAsync(_token, request);
            _cart.Clear();
            UpdateCartDisplay();
            MessageBox.Show(
                $"Transaksi berhasil disimpan.\n\nID: {result.Id}\nTotal: {result.TotalAmount.ToString("C0", new System.Globalization.CultureInfo("id-ID"))}",
                "Transaksi berhasil",
                MessageBoxButtons.OK,
                MessageBoxIcon.Information);
            await LoadProductsAsync();
        }
        catch (HttpRequestException ex)
        {
            MessageBox.Show(ex.Message, "Transaksi gagal", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
        catch (Exception ex)
        {
            MessageBox.Show(ex.Message, "Kesalahan", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
        finally
        {
            btnCheckout.Text = "SELESAIKAN TRANSAKSI";
            btnCheckout.Enabled = _cart.Count > 0;
        }
    }

    private sealed class ProductRow(Product product)
    {
        public int Id => product.Id;
        public string Name => product.Name;
        public decimal Price => product.Price;
        public int Stock => product.Stock;
    }

    private sealed class CartRow(CartItem item)
    {
        public int ProductId => item.Product.Id;
        public string ProductName => item.Product.Name;
        public decimal UnitPrice => item.Product.Price;
        public int Quantity => item.Quantity;
        public decimal Subtotal => item.Subtotal;
    }
}