namespace jsonut_desktop;

partial class MainForm
{
    private System.ComponentModel.IContainer? components = null;
    private Panel pnlHeader = null!;
    private Label lblAppTitle = null!;
    private Label lblAppSubtitle = null!;
    private Label lblCashier = null!;
    private Label lblConnection = null!;
    private Button btnRefresh = null!;
    private Panel pnlFooter = null!;
    private Label lblFooter = null!;
    private SplitContainer splitMain = null!;
    private Panel pnlProducts = null!;
    private Panel pnlCart = null!;
    private Label lblProductsTitle = null!;
    private Label lblCartTitle = null!;
    private TextBox txtSearch = null!;
    private Button btnSearch = null!;
    private Button btnAddToCart = null!;
    private DataGridView dgvProducts = null!;
    private DataGridView dgvCart = null!;
    private Button btnIncrease = null!;
    private Button btnDecrease = null!;
    private Button btnRemove = null!;
    private Button btnClearCart = null!;
    private ComboBox cmbPaymentMethod = null!;
    private Label lblItemCount = null!;
    private Label lblTotal = null!;
    private Button btnCheckout = null!;

    protected override void Dispose(bool disposing)
    {
        if (disposing && components is not null) components.Dispose();
        base.Dispose(disposing);
    }

    private void InitializeComponent()
    {
        components = new System.ComponentModel.Container();
        pnlHeader = new Panel();
        lblAppTitle = new Label();
        lblAppSubtitle = new Label();
        lblCashier = new Label();
        lblConnection = new Label();
        btnRefresh = new Button();
        pnlFooter = new Panel();
        lblFooter = new Label();
        splitMain = new SplitContainer();
        pnlProducts = new Panel();
        lblProductsTitle = new Label();
        txtSearch = new TextBox();
        btnSearch = new Button();
        btnAddToCart = new Button();
        dgvProducts = new DataGridView();
        pnlCart = new Panel();
        lblCartTitle = new Label();
        dgvCart = new DataGridView();
        btnIncrease = new Button();
        btnDecrease = new Button();
        btnRemove = new Button();
        btnClearCart = new Button();
        cmbPaymentMethod = new ComboBox();
        lblItemCount = new Label();
        lblTotal = new Label();
        btnCheckout = new Button();
        pnlHeader.SuspendLayout();
        pnlFooter.SuspendLayout();
        ((System.ComponentModel.ISupportInitialize)splitMain).BeginInit();
        splitMain.Panel1.SuspendLayout();
        splitMain.Panel2.SuspendLayout();
        splitMain.SuspendLayout();
        pnlProducts.SuspendLayout();
        ((System.ComponentModel.ISupportInitialize)dgvProducts).BeginInit();
        pnlCart.SuspendLayout();
        ((System.ComponentModel.ISupportInitialize)dgvCart).BeginInit();
        SuspendLayout();
        // 
        // MainForm
        // 
        AutoScaleMode = AutoScaleMode.Font;
        BackColor = Color.FromArgb(255, 247, 251);
        ClientSize = new Size(1220, 790);
        MinimumSize = new Size(1050, 680);
        StartPosition = FormStartPosition.CenterScreen;
        Text = "JSONut | Desktop POS";
        Font = new Font("Segoe UI", 9F);
        // 
        // Header
        // 
        pnlHeader.BackColor = Color.FromArgb(190, 70, 124);
        pnlHeader.Dock = DockStyle.Top;
        pnlHeader.Height = 78;
        pnlHeader.Padding = new Padding(22, 12, 22, 10);
        pnlHeader.Controls.Add(btnRefresh);
        pnlHeader.Controls.Add(lblConnection);
        pnlHeader.Controls.Add(lblCashier);
        pnlHeader.Controls.Add(lblAppSubtitle);
        pnlHeader.Controls.Add(lblAppTitle);
        Controls.Add(pnlHeader);
        // 
        // Header labels
        // 
        lblAppTitle.AutoSize = true;
        lblAppTitle.Location = new Point(22, 10);
        lblAppTitle.Font = new Font("Segoe UI", 16F, FontStyle.Bold);
        lblAppTitle.ForeColor = Color.FromArgb(255, 250, 253);
        lblAppTitle.Text = "JSONUT  |  POINT OF SALE";
        lblAppSubtitle.AutoSize = true;
        lblAppSubtitle.Location = new Point(24, 44);
        lblAppSubtitle.Font = new Font("Segoe UI", 8.5F);
        lblAppSubtitle.ForeColor = Color.FromArgb(255, 232, 243);
        lblAppSubtitle.Text = "Kasir toko • Transaksi langsung";
        lblCashier.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        lblCashier.AutoSize = true;
        lblCashier.Location = new Point(770, 16);
        lblCashier.Font = new Font("Segoe UI", 9F, FontStyle.Bold);
        lblCashier.ForeColor = Color.White;
        lblConnection.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        lblConnection.AutoSize = true;
        lblConnection.Location = new Point(770, 43);
        lblConnection.Font = new Font("Segoe UI", 8F, FontStyle.Bold);
        lblConnection.ForeColor = Color.FromArgb(226, 239, 219);
        lblConnection.Text = "Menyiapkan koneksi...";
        btnRefresh.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        btnRefresh.Location = new Point(1050, 20);
        btnRefresh.Size = new Size(130, 36);
        btnRefresh.Text = "Refresh Produk";
        StyleButton(btnRefresh, Color.FromArgb(252, 226, 239), Color.FromArgb(190, 70, 124));
        // 
        // Main split
        // 
        splitMain.Size = new Size(1220, 682);
        splitMain.Dock = DockStyle.Fill;
        splitMain.Padding = new Padding(16);
        splitMain.SplitterDistance = 650;
        splitMain.BackColor = Color.FromArgb(255, 247, 251);
        splitMain.Panel1.Padding = new Padding(0, 14, 8, 14);
        splitMain.Panel2.Padding = new Padding(8, 14, 0, 14);
        Controls.Add(splitMain);
        splitMain.BringToFront();
        // 
        // Products panel
        // 
        pnlProducts.Dock = DockStyle.Fill;
        pnlProducts.BackColor = Color.White;
        pnlProducts.Padding = new Padding(18);
        splitMain.Panel1.Controls.Add(pnlProducts);
        lblProductsTitle.AutoSize = true;
        lblProductsTitle.Location = new Point(18, 16);
        lblProductsTitle.Font = new Font("Segoe UI", 14F, FontStyle.Bold);
        lblProductsTitle.ForeColor = Color.FromArgb(76, 48, 65);
        lblProductsTitle.Text = "Daftar Produk";
        pnlProducts.Controls.Add(lblProductsTitle);
        txtSearch.Location = new Point(18, 58);
        txtSearch.Size = new Size(350, 32);
        txtSearch.Font = new Font("Segoe UI", 9.5F);
        txtSearch.PlaceholderText = "Cari nama donat...";
        txtSearch.BorderStyle = BorderStyle.FixedSingle;
        pnlProducts.Controls.Add(txtSearch);
        btnSearch.Location = new Point(378, 56);
        btnSearch.Size = new Size(88, 34);
        btnSearch.Text = "Cari";
        StyleButton(btnSearch, Color.FromArgb(252, 226, 239), Color.FromArgb(190, 70, 124));
        pnlProducts.Controls.Add(btnSearch);
        btnAddToCart.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        btnAddToCart.Location = new Point(480, 56);
        btnAddToCart.Size = new Size(145, 34);
        btnAddToCart.Text = "Tambah ke Keranjang";
        StyleButton(btnAddToCart, Color.FromArgb(218, 83, 145), Color.White);
        pnlProducts.Controls.Add(btnAddToCart);
        dgvProducts.Location = new Point(18, 108);
        dgvProducts.Size = new Size(607, 480);
        dgvProducts.Anchor = AnchorStyles.Top | AnchorStyles.Bottom | AnchorStyles.Left | AnchorStyles.Right;
        StyleGrid(dgvProducts);
        pnlProducts.Controls.Add(dgvProducts);
        // 
        // Cart panel
        // 
        pnlCart.Dock = DockStyle.Fill;
        pnlCart.BackColor = Color.White;
        pnlCart.Padding = new Padding(18);
        splitMain.Panel2.Controls.Add(pnlCart);
        lblCartTitle.AutoSize = true;
        lblCartTitle.Location = new Point(18, 16);
        lblCartTitle.Font = new Font("Segoe UI", 14F, FontStyle.Bold);
        lblCartTitle.ForeColor = Color.FromArgb(76, 48, 65);
        lblCartTitle.Text = "Keranjang";
        pnlCart.Controls.Add(lblCartTitle);
        dgvCart.Location = new Point(18, 58);
        dgvCart.Size = new Size(470, 340);
        dgvCart.Anchor = AnchorStyles.Top | AnchorStyles.Bottom | AnchorStyles.Left | AnchorStyles.Right;
        StyleGrid(dgvCart);
        pnlCart.Controls.Add(dgvCart);
        btnDecrease.Location = new Point(18, 412);
        btnDecrease.Size = new Size(44, 34);
        btnDecrease.Text = "−";
        StyleButton(btnDecrease, Color.FromArgb(252, 226, 239), Color.FromArgb(190, 70, 124));
        pnlCart.Controls.Add(btnDecrease);
        btnIncrease.Location = new Point(70, 412);
        btnIncrease.Size = new Size(44, 34);
        btnIncrease.Text = "+";
        StyleButton(btnIncrease, Color.FromArgb(252, 226, 239), Color.FromArgb(190, 70, 124));
        pnlCart.Controls.Add(btnIncrease);
        btnRemove.Location = new Point(124, 412);
        btnRemove.Size = new Size(100, 34);
        btnRemove.Text = "Hapus item";
        StyleButton(btnRemove, Color.FromArgb(253, 235, 243), Color.FromArgb(196, 57, 117));
        pnlCart.Controls.Add(btnRemove);
        btnClearCart.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        btnClearCart.Location = new Point(362, 412);
        btnClearCart.Size = new Size(126, 34);
        btnClearCart.Text = "Kosongkan";
        StyleButton(btnClearCart, Color.FromArgb(252, 226, 239), Color.FromArgb(190, 70, 124));
        pnlCart.Controls.Add(btnClearCart);
        lblItemCount.Location = new Point(18, 456);
        lblItemCount.Size = new Size(130, 22);
        lblItemCount.Font = new Font("Segoe UI", 8.5F, FontStyle.Bold);
        lblItemCount.ForeColor = Color.FromArgb(151, 112, 132);
        lblItemCount.Text = "0 item";
        pnlCart.Controls.Add(lblItemCount);
        var paymentLabel = new Label { Text = "Metode pembayaran", Location = new Point(18, 482), Size = new Size(160, 20), ForeColor = Color.FromArgb(73, 51, 46), Font = new Font("Segoe UI", 8.5F, FontStyle.Bold) };
        pnlCart.Controls.Add(paymentLabel);
        cmbPaymentMethod.DropDownStyle = ComboBoxStyle.DropDownList;
        cmbPaymentMethod.Items.AddRange(new object[] { "tunai", "qris", "transfer" });
        cmbPaymentMethod.Location = new Point(18, 506);
        cmbPaymentMethod.Size = new Size(180, 30);
        pnlCart.Controls.Add(cmbPaymentMethod);
        var totalLabel = new Label { Text = "TOTAL", Location = new Point(224, 482), Size = new Size(100, 20), ForeColor = Color.FromArgb(151, 112, 132), Font = new Font("Segoe UI", 8F, FontStyle.Bold) };
        pnlCart.Controls.Add(totalLabel);
        lblTotal.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        lblTotal.Location = new Point(220, 502);
        lblTotal.Size = new Size(268, 34);
        lblTotal.TextAlign = ContentAlignment.MiddleRight;
        lblTotal.Font = new Font("Segoe UI", 17F, FontStyle.Bold);
        lblTotal.ForeColor = Color.FromArgb(218, 83, 145);
        lblTotal.Text = "Rp0";
        pnlCart.Controls.Add(lblTotal);
        btnCheckout.Anchor = AnchorStyles.Bottom | AnchorStyles.Left | AnchorStyles.Right;
        btnCheckout.Location = new Point(18, 552);
        btnCheckout.Size = new Size(470, 48);
        btnCheckout.Text = "SELESAIKAN TRANSAKSI";
        btnCheckout.Enabled = false;
        StyleButton(btnCheckout, Color.FromArgb(218, 83, 145), Color.White);
        pnlCart.Controls.Add(btnCheckout);
        // 
        // Footer
        // 
        pnlFooter.Dock = DockStyle.Bottom;
        pnlFooter.Height = 30;
        pnlFooter.BackColor = Color.FromArgb(252, 226, 239);
        pnlFooter.Controls.Add(lblFooter);
        lblFooter.Dock = DockStyle.Fill;
        lblFooter.TextAlign = ContentAlignment.MiddleCenter;
        lblFooter.Font = new Font("Segoe UI", 8F);
        lblFooter.ForeColor = Color.FromArgb(125, 83, 105);
        lblFooter.Text = "JSONut • Sistem Kasir";
        Controls.Add(pnlFooter);
        pnlFooter.BringToFront();
        pnlHeader.BringToFront();
        // 
        // MainForm
        // 
        pnlHeader.ResumeLayout(false);
        pnlHeader.PerformLayout();
        pnlFooter.ResumeLayout(false);
        splitMain.Panel1.ResumeLayout(false);
        splitMain.Panel2.ResumeLayout(false);
        ((System.ComponentModel.ISupportInitialize)splitMain).EndInit();
        splitMain.ResumeLayout(false);
        pnlProducts.ResumeLayout(false);
        pnlProducts.PerformLayout();
        ((System.ComponentModel.ISupportInitialize)dgvProducts).EndInit();
        pnlCart.ResumeLayout(false);
        pnlCart.PerformLayout();
        ((System.ComponentModel.ISupportInitialize)dgvCart).EndInit();
        ResumeLayout(false);
    }

    private static void StyleButton(Button button, Color background, Color foreground)
    {
        button.FlatStyle = FlatStyle.Flat;
        button.FlatAppearance.BorderSize = 0;
        button.BackColor = background;
        button.ForeColor = foreground;
        button.Font = new Font("Segoe UI", 8.5F, FontStyle.Bold);
        button.Cursor = Cursors.Hand;
    }

    private static void StyleGrid(DataGridView grid)
    {
        grid.AllowUserToAddRows = false;
        grid.AllowUserToDeleteRows = false;
        grid.AllowUserToResizeRows = false;
        grid.ReadOnly = true;
        grid.MultiSelect = false;
        grid.SelectionMode = DataGridViewSelectionMode.FullRowSelect;
        grid.RowHeadersVisible = false;
        grid.BackgroundColor = Color.White;
        grid.BorderStyle = BorderStyle.None;
        grid.GridColor = Color.FromArgb(243, 218, 231);
        grid.EnableHeadersVisualStyles = false;
        grid.ColumnHeadersDefaultCellStyle.BackColor = Color.FromArgb(252, 226, 239);
        grid.ColumnHeadersDefaultCellStyle.ForeColor = Color.FromArgb(190, 70, 124);
        grid.ColumnHeadersDefaultCellStyle.Font = new Font("Segoe UI", 8.5F, FontStyle.Bold);
        grid.DefaultCellStyle.Font = new Font("Segoe UI", 9F);
        grid.DefaultCellStyle.ForeColor = Color.FromArgb(76, 48, 65);
        grid.DefaultCellStyle.SelectionBackColor = Color.FromArgb(253, 235, 243);
        grid.DefaultCellStyle.SelectionForeColor = Color.FromArgb(190, 70, 124);
        grid.RowTemplate.Height = 34;
        grid.AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.None;
    }
}