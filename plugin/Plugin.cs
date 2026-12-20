using MediaBrowser.Common.Configuration;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Model.Serialization;

namespace Jellyfin.Plugin.LibraryView;

public class PluginConfiguration : BasePluginConfiguration
{
}

public class Plugin : BasePlugin<PluginConfiguration>, IHasWebPages
{
    public Plugin(IApplicationPaths applicationPaths, IXmlSerializer xmlSerializer)
        : base(applicationPaths, xmlSerializer)
    {
    }

    public override string Name => "Library View";

    public override Guid Id => Guid.Parse("6f3b7c1e-2a4d-4e8b-9c51-3d7a0b2e8f14");

    public override string Description => "A 3D curved carousel and glass shelves for your book library, at /LibraryView/.";

    public IEnumerable<PluginPageInfo> GetPages() =>
    [
        new PluginPageInfo { Name = Name, EmbeddedResourcePath = $"{GetType().Namespace}.Configuration.configPage.html" },
    ];
}
