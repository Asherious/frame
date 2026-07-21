using System.Text;

namespace ProjectFilms.Backend.Utils;

public static class Base64Url
{
    public static string Encode(string value)
    {
        var bytes = Encoding.UTF8.GetBytes(value);
        return Convert.ToBase64String(bytes)
            .TrimEnd('=')
            .Replace('+', '-')
            .Replace('/', '_');
    }

    public static string Decode(string value)
    {
        var base64 = value
            .Replace('-', '+')
            .Replace('_', '/');
        var pad = base64.Length % 4;
        if (pad > 0)
        {
            base64 += new string('=', 4 - pad);
        }

        var bytes = Convert.FromBase64String(base64);
        return Encoding.UTF8.GetString(bytes);
    }
}
