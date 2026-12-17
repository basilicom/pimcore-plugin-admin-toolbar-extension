<?php

namespace Basilicom\ToolbarExtension;

use Pimcore\Extension\Bundle\AbstractPimcoreBundle;

/**
 * The Admin UI Classic assets are added by AdminClassicAssetsListener, the Studio plugin by the
 * WebpackEntryPointProvider. So the class needs no interface that only some Pimcore versions know
 * (PimcoreBundleAdminClassicInterface exists in Pimcore 11 and 12, neither in 10 nor in 2026).
 */
class PimcorePluginAdminToolbarExtensionBundle extends AbstractPimcoreBundle
{
    public function getPath(): string
    {
        return \dirname(__DIR__);
    }
}
