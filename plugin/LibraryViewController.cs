using System.Reflection;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.StaticFiles;

namespace Jellyfin.Plugin.LibraryView;

/// <summary>Serves the embedded page. Anonymous is fine: it is static files, and covers are public in Jellyfin.</summary>
[ApiController]
[AllowAnonymous]
[Route("LibraryView")]
public class LibraryViewController : ControllerBase
{
    private static readonly Assembly Asm = typeof(LibraryViewController).Assembly;

    // "web/assets\x.js" (Windows RecursiveDir) -> "assets/x.js"; lookup only, so no path traversal
    private static readonly Dictionary<string, string> Files = Asm.GetManifestResourceNames()
        .Where(n => n.StartsWith("web/", StringComparison.Ordinal))
        .ToDictionary(n => n[4..].Replace('\\', '/'), n => n, StringComparer.OrdinalIgnoreCase);

    private static readonly FileExtensionContentTypeProvider Types = new();

    [HttpGet("{**path}")]
    public IActionResult Get(string? path)
    {
        if (string.IsNullOrEmpty(path))
        {
            // relative asset URLs need the trailing slash
            return Request.Path.Value?.EndsWith('/') == true
                ? Serve("index.html")
                : Redirect(Request.PathBase + Request.Path + "/");
        }

        return Serve(path);
    }

    private IActionResult Serve(string path)
    {
        if (!Files.TryGetValue(path, out var name))
        {
            return NotFound();
        }

        return File(Asm.GetManifestResourceStream(name)!, Types.TryGetContentType(path, out var type) ? type : "application/octet-stream");
    }
}
