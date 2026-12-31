using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using jsonut_desktop.Models;

namespace jsonut_desktop.Services;

public sealed class ApiClient : IDisposable
{
    private readonly HttpClient _httpClient;
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public ApiClient(string serverUrl)
    {
        var normalizedUrl = serverUrl.Trim().TrimEnd('/') + "/";
        if (!Uri.TryCreate(normalizedUrl, UriKind.Absolute, out var baseUri) ||
            (baseUri.Scheme != Uri.UriSchemeHttp && baseUri.Scheme != Uri.UriSchemeHttps))
        {
            throw new ArgumentException("Alamat server harus berupa URL HTTP atau HTTPS yang valid.");
        }

        _httpClient = new HttpClient
        {
            BaseAddress = new Uri(new Uri(normalizedUrl), "api/"),
            Timeout = TimeSpan.FromSeconds(20)
        };
    }

    public async Task<AuthSession> LoginAsync(string email, string password)
    {
        using var response = await _httpClient.PostAsJsonAsync(
            "users/login",
            new { email, password },
            JsonOptions);

        var result = await ReadResponseAsync<AuthSession>(response);
        if (result.Data is null || string.IsNullOrWhiteSpace(result.Data.Token))
            throw new InvalidOperationException("Server tidak mengirimkan sesi login yang valid.");

        if (!string.Equals(result.Data.User.Role, "admin", StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("Akun ini tidak memiliki akses kasir.");

        return result.Data;
    }

    public async Task<List<Product>> GetProductsAsync(string token)
    {
        using var request = CreateAuthorizedRequest(HttpMethod.Get, "products", token);
        using var response = await _httpClient.SendAsync(request);
        var result = await ReadResponseAsync<List<Product>>(response);
        return result.Data ?? [];
    }

    public async Task<OfflineTransactionResult> CreateOfflineTransactionAsync(
        string token,
        OfflineTransactionRequest transaction)
    {
        using var request = CreateAuthorizedRequest(HttpMethod.Post, "transactions/offline", token);
        request.Content = JsonContent.Create(transaction, options: JsonOptions);

        using var response = await _httpClient.SendAsync(request);
        var result = await ReadResponseAsync<OfflineTransactionResult>(response);
        return result.Data ?? throw new InvalidOperationException("Server tidak mengembalikan data transaksi.");
    }

    private static HttpRequestMessage CreateAuthorizedRequest(HttpMethod method, string endpoint, string token)
    {
        var request = new HttpRequestMessage(method, endpoint);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return request;
    }

    private static async Task<ApiResponse<T>> ReadResponseAsync<T>(HttpResponseMessage response)
    {
        var body = await response.Content.ReadAsStringAsync();
        ApiResponse<T>? result = null;

        try
        {
            result = JsonSerializer.Deserialize<ApiResponse<T>>(body, JsonOptions);
        }
        catch (JsonException)
        {
            // Ditangani di bawah dengan pesan HTTP yang aman ditampilkan.
        }

        if (!response.IsSuccessStatusCode || result?.Success == false)
        {
            var message = result?.Message;
            if (string.IsNullOrWhiteSpace(message))
                message = response.StatusCode == HttpStatusCode.Unauthorized
                    ? "Sesi login berakhir. Silakan login kembali."
                    : $"Permintaan ke server gagal ({(int)response.StatusCode}).";

            throw new HttpRequestException(message, null, response.StatusCode);
        }

        return result ?? throw new InvalidOperationException("Format respons server tidak dikenali.");
    }

    public void Dispose() => _httpClient.Dispose();
}