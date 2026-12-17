# Pimcore Plugin Admin Toolbar Extension

This plugin allows you to integrate your own menu items into the backend. The target urls can be opened in the iframe panel within the Pimcore admin interface or in a new window.
You can add items to the main toolbar and to existing main toolbar items (file, extras, settings) as well.

It works with the Admin UI Classic (Pimcore 10, 11 and 12) and with Pimcore Studio (Pimcore 12 with Studio 2025.4 and Pimcore 2026).

<img src="docs/admin-screen.png" alt="Admin Screen" style="width: 400px;">

## Version information

| Bundle Version | PHP  | Pimcore                               | Admin UI                                   |
|----------------|------|---------------------------------------|--------------------------------------------|
| 2.0.0          | 8.1+ | ^10.6, ^11.0, ^12.3.9, ^2026.1        | Admin UI Classic (10, 11, 12), Studio (12, 2026) |
| 1.0.1          | ^8.3 | ^11.0                                 | Admin UI Classic                           |

## Installation

```shell
composer require basilicom/pimcore-plugin-admin-toolbar-extension
```

### Activate Plugin

Add to `config/bundles.php`:

```php
return [
    // ...
    Basilicom\ToolbarExtension\PimcorePluginAdminToolbarExtensionBundle::class => ['all' => true],
];
```

### Install Assets

```shell
bin/console assets:install --symlink --relative
```

### Add config

```yaml
pimcore_plugin_admin_toolbar_extension:
    custom_css: '/build/static/custom_icons.css'
    main_toolbar:
        infos:
            label: Information
            iconCls: 'pimcore_icon_operator_text'
            studio_icon: 'info-circle'
            menu:
                infos_default:
                    label: Default information
                    iconCls: 'pimcore_icon_operator_boolean'
                    url: '/admin/basilicom-toolbar-extension/demo'
                infos_expert:
                    label: Expert information
                    menu:
                        info_item_two_sub:
                            label: Info Item Two Sub
                            url: '/admin/basilicom-toolbar-extension/demo'
        docs:
            label: Search Google
            iconCls: 'pimcore_icon_operator_boolean'
            studio_icon: 'share'
            url: 'https://google.com'
            new_window: true

    extras_menu:
        services:
            label: Services
            menu:
                monit:
                    label: Monit
                    url: '/admin/basilicom-toolbar-extension/demo'
                supervisor:
                    label: Supervisor
                    url: '/admin/basilicom-toolbar-extension/demo'
        elastic:
            label: Elastic Search
            iconCls: 'pimcore_nav_icon_search'
            url: '/admin/basilicom-toolbar-extension/demo'

    settings_menu:
        some_settings_entry:
            label: Settings Entry
            url: '/admin/basilicom-toolbar-extension/demo'

    file_menu:
        some_file_entry:
            label: File Entry
            iconCls: 'pimcore_icon_operator_boolean'
            url: '/admin/basilicom-toolbar-extension/demo'
```

| Option        | Description                                                                                       |
|---------------|---------------------------------------------------------------------------------------------------|
| `label`       | Text of the entry, run through the admin translations                                            |
| `url`         | Page to open. Entries with a `menu` need none                                                    |
| `iconCls`     | Admin UI Classic: CSS class of the icon                                                           |
| `studio_icon` | Pimcore Studio: name of a Studio icon (e.g. `info-circle`) or path to an SVG (`/bundles/app/x.svg`) |
| `new_window`  | Opens the url in a new browser window instead of a tab of the backend                            |
| `menu`        | Entries of a sub menu, two levels at most                                                         |
| `custom_css`  | Admin UI Classic: stylesheet to import, e.g. for own icon classes                                |

### Pimcore Studio

In Pimcore Studio the entries are added to the main navigation:

| Configuration   | Studio main navigation         |
|-----------------|--------------------------------|
| `main_toolbar`  | own entries on the first level |
| `file_menu`     | Quick Access                   |
| `extras_menu`   | Data Management                |
| `settings_menu` | System                         |

Pages open in a tab of Studio, in an iframe. Pages below `/admin/...` only exist where the Admin UI Classic is
installed; on Pimcore 2026 use other urls.
The demo page is available at `/pimcore-studio/api/basilicom-toolbar-extension/demo` for Studio.

The Studio plugin reads the configuration from `/pimcore-studio/api/basilicom-toolbar-extension/config`, only for
logged-in users.

### Pimcore nav icon css classes

see: https://github.com/pimcore/admin-ui-classic-bundle/blob/2.x/public/css/icons.css

## Development

The Admin UI Classic script (`public/js/pimcore/startup.js`) needs no build. The Studio plugin is built with Rsbuild
in Docker, the result in `public/studio/build` is committed:

```shell
make yarn-install
make yarn-build-studio
```
