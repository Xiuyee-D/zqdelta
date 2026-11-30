# Browser dependency notices

| Dependency                | Source                                                                                                             | License                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| MathJax 3.2.2             | Original npm distribution; source paths, integrity and file hashes in [manifest.json](mathjax-3.2.2/manifest.json) | [Apache-2.0](mathjax-3.2.2/LICENSE)    |
| vanilla-back-to-top 7.2.1 | [Upstream release](https://github.com/vfeskov/vanilla-back-to-top/tree/v7.2.1), npm distribution via jsDelivr      | [MIT](vanilla-back-to-top.LICENSE.txt) |

Keep vendor bytes unchanged. Entry-script integrity values are pinned in `_config.yml`. MathJax loads only on formula pages; its fonts, extensions, menu and accessibility resources load as needed. Preserve those resource trees and the manifest when updating it.
