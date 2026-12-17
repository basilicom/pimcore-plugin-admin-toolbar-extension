<?php

namespace Basilicom\ToolbarExtension\EventListener;

use Pimcore\Event\BundleManager\PathsEvent;
use Pimcore\Event\BundleManagerEvents;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

/**
 * Adds the scripts and styles of the Admin UI Classic. Pimcore only asks for them where the Admin UI Classic
 * is installed (part of Pimcore 10, pimcore/admin-ui-classic-bundle on 11 and 12).
 */
class AdminClassicAssetsListener implements EventSubscriberInterface
{
    public static function getSubscribedEvents(): array
    {
        return [
            BundleManagerEvents::JS_PATHS => 'onJsPaths',
            BundleManagerEvents::CSS_PATHS => 'onCssPaths',
        ];
    }

    public function onJsPaths(PathsEvent $event): void
    {
        $event->addPaths([
            '/admin/basilicom-toolbar-extension/js/pimcore/config.js',
            '/bundles/pimcorepluginadmintoolbarextension/js/pimcore/startup.js',
        ]);
    }

    public function onCssPaths(PathsEvent $event): void
    {
        $event->addPaths(['/admin/basilicom-toolbar-extension/css/pimcore/custom_css.css']);
    }
}
