<?php

namespace Basilicom\ToolbarExtension\Routing;

use Basilicom\ToolbarExtension\Controller\DefaultController;
use Symfony\Component\Config\Loader\Loader;
use Symfony\Component\DependencyInjection\ParameterBag\ParameterBagInterface;
use Symfony\Component\Routing\Route;
use Symfony\Component\Routing\RouteCollection;

/**
 * The routes of the bundle, only those the installed admin interfaces can use:
 *
 * - below /admin for the Admin UI Classic, which protects that prefix with its firewall
 * - below the prefix of the Studio API ("/pimcore-studio/api") for Pimcore Studio and its firewall
 *
 * Routes are added here and not as attributes at the controller: Symfony 5.4 (Pimcore 10) and Symfony 7
 * (Pimcore 12 and later) share no attribute class and no loader type for them. Pimcore 2026 has no Admin UI
 * Classic, there an /admin route would not be covered by any firewall.
 */
class RouteLoader extends Loader
{
    public const TYPE = 'basilicom_toolbar_extension';

    private const STUDIO_URL_PREFIX_PARAMETER = 'pimcore_studio_backend.url_prefix';

    /**
     * @param array<string, string> $bundles
     */
    public function __construct(
        private readonly ParameterBagInterface $parameterBag,
        private readonly array $bundles,
    ) {
        parent::__construct();
    }

    public function load(mixed $resource, ?string $type = null): RouteCollection
    {
        $routes = new RouteCollection();

        if (isset($this->bundles['PimcoreAdminBundle'])) {
            $this->add($routes, 'js_config', '/admin/basilicom-toolbar-extension/js/pimcore/config.js', 'jsConfig');
            $this->add($routes, 'custom_css', '/admin/basilicom-toolbar-extension/css/pimcore/custom_css.css', 'customCss');
            $this->add($routes, 'demo', '/admin/basilicom-toolbar-extension/demo', 'demo');
        }

        if ($this->parameterBag->has(self::STUDIO_URL_PREFIX_PARAMETER)) {
            $prefix = rtrim((string) $this->parameterBag->get(self::STUDIO_URL_PREFIX_PARAMETER), '/');
            $this->add($routes, 'studio_config', $prefix . '/basilicom-toolbar-extension/config', 'studioConfig');
            $this->add($routes, 'studio_demo', $prefix . '/basilicom-toolbar-extension/demo', 'demo');
        }

        return $routes;
    }

    public function supports(mixed $resource, ?string $type = null): bool
    {
        return $type === self::TYPE;
    }

    private function add(RouteCollection $routes, string $name, string $path, string $action): void
    {
        $routes->add(
            'basilicom_toolbar_extension_' . $name,
            new Route($path, ['_controller' => DefaultController::class . '::' . $action], methods: ['GET'])
        );
    }
}
