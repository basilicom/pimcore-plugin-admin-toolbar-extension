<?php

namespace Basilicom\ToolbarExtension\DependencyInjection;

use Symfony\Component\Config\FileLocator;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Loader;
use Symfony\Component\HttpKernel\DependencyInjection\Extension;

class PimcorePluginAdminToolbarExtensionExtension extends Extension
{
    /** Only exists with pimcore/studio-ui-bundle, so with Pimcore 12 and later. */
    private const STUDIO_ENTRY_POINT_INTERFACE =
        'Pimcore\Bundle\StudioUiBundle\Webpack\WebpackEntryPointProviderInterface';

    public function load(array $configs, ContainerBuilder $container): void
    {
        $configuration = new Configuration();
        $config = $this->processConfiguration($configuration, $configs);

        $container->setParameter('basilicom_toolbar_extension.config', $config);

        $loader = new Loader\YamlFileLoader($container, new FileLocator(__DIR__ . '/../../config'));
        $loader->load('services.yaml');

        // the plugin for Pimcore Studio, without Pimcore Studio its class could not be loaded
        if (interface_exists(self::STUDIO_ENTRY_POINT_INTERFACE)) {
            $loader->load('services_studio.yaml');
        }
    }
}
