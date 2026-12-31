using jsonut_desktop.Models;
using jsonut_desktop.Services;

namespace jsonut_desktop;

public sealed class LoginForm : Form
{
    private readonly TextBox _serverUrl = new();
    private readonly TextBox _email = new();
    private readonly TextBox _password = new();
    private readonly Button _loginButton = new();
    private readonly Label _message = new();

    public LoginForm()
    {
        Text = "JSONut | Login Kasir";
        StartPosition = FormStartPosition.CenterScreen;
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        MinimizeBox = true;
        ClientSize = new Size(470, 540);
        BackColor = Color.FromArgb(255, 247, 251);
        Font = new Font("Segoe UI", 10F);

        var card = new Panel
        {
            BackColor = Color.White,
            Location = new Point(35, 28),
            Size = new Size(400, 480),
            Padding = new Padding(28)
        };
        Controls.Add(card);

        var brand = new Label
        {
            Text = "J",
            TextAlign = ContentAlignment.MiddleCenter,
            Font = new Font("Segoe UI", 26F, FontStyle.Bold),
            ForeColor = Color.White,
            BackColor = Color.FromArgb(218, 83, 145),
            Location = new Point(162, 25),
            Size = new Size(76, 76)
        };
        card.Controls.Add(brand);

        AddLabel(card, "JSONUT", 28, 116, 344, 34, 18, true, Color.FromArgb(76, 48, 65), ContentAlignment.MiddleCenter);
        AddLabel(card, "DESKTOP POINT OF SALE", 28, 148, 344, 22, 9, true, Color.FromArgb(151, 112, 132), ContentAlignment.MiddleCenter);

        AddLabel(card, "Alamat server", 28, 194, 344, 20, 9, true, Color.FromArgb(73, 51, 46));
        ConfigureTextBox(_serverUrl, "http://localhost:3000", 28, 216, 344);
        card.Controls.Add(_serverUrl);

        AddLabel(card, "Email admin", 28, 262, 344, 20, 9, true, Color.FromArgb(73, 51, 46));
        ConfigureTextBox(_email, "", 28, 284, 344);
        _email.PlaceholderText = "nama@email.com";
        card.Controls.Add(_email);

        AddLabel(card, "Password", 28, 330, 344, 20, 9, true, Color.FromArgb(73, 51, 46));
        ConfigureTextBox(_password, "", 28, 352, 344);
        _password.UseSystemPasswordChar = true;
        _password.PlaceholderText = "Masukkan password admin";
        card.Controls.Add(_password);

        _loginButton.Text = "MASUK KE KASIR";
        _loginButton.Location = new Point(28, 402);
        _loginButton.Size = new Size(344, 42);
        _loginButton.FlatStyle = FlatStyle.Flat;
        _loginButton.FlatAppearance.BorderSize = 0;
        _loginButton.BackColor = Color.FromArgb(218, 83, 145);
        _loginButton.ForeColor = Color.White;
        _loginButton.Font = new Font("Segoe UI", 9.5F, FontStyle.Bold);
        _loginButton.Cursor = Cursors.Hand;
        _loginButton.Click += LoginButton_Click;
        card.Controls.Add(_loginButton);

        _message.Location = new Point(28, 450);
        _message.Size = new Size(344, 22);
        _message.ForeColor = Color.FromArgb(196, 57, 117);
        _message.Font = new Font("Segoe UI", 8.5F);
        _message.TextAlign = ContentAlignment.MiddleCenter;
        card.Controls.Add(_message);

        AcceptButton = _loginButton;
    }

    private static void AddLabel(Control parent, string text, int x, int y, int width, int height,
        float size, bool bold, Color color, ContentAlignment alignment = ContentAlignment.MiddleLeft)
    {
        parent.Controls.Add(new Label
        {
            Text = text,
            Location = new Point(x, y),
            Size = new Size(width, height),
            Font = new Font("Segoe UI", size, bold ? FontStyle.Bold : FontStyle.Regular),
            ForeColor = color,
            TextAlign = alignment
        });
    }

    private static void ConfigureTextBox(TextBox box, string value, int x, int y, int width)
    {
        box.Text = value;
        box.Location = new Point(x, y);
        box.Size = new Size(width, 34);
        box.BorderStyle = BorderStyle.FixedSingle;
        box.BackColor = Color.FromArgb(255, 247, 251);
        box.ForeColor = Color.FromArgb(76, 48, 65);
        box.Font = new Font("Segoe UI", 10F);
    }

    private async void LoginButton_Click(object? sender, EventArgs e)
    {
        if (string.IsNullOrWhiteSpace(_email.Text) || string.IsNullOrWhiteSpace(_password.Text))
        {
            _message.Text = "Email dan password wajib diisi.";
            return;
        }

        SetBusy(true);
        try
        {
            using var api = new ApiClient(_serverUrl.Text);
            AuthSession session = await api.LoginAsync(_email.Text.Trim(), _password.Text);

            Hide();
            using var mainForm = new MainForm(_serverUrl.Text, session);
            mainForm.ShowDialog();
            Close();
        }
        catch (Exception ex)
        {
            _message.Text = ex.Message;
        }
        finally
        {
            if (!IsDisposed)
                SetBusy(false);
        }
    }

    private void SetBusy(bool busy)
    {
        _loginButton.Enabled = !busy;
        _loginButton.Text = busy ? "MENGHUBUNGKAN..." : "MASUK KE KASIR";
        Cursor = busy ? Cursors.WaitCursor : Cursors.Default;
    }
}