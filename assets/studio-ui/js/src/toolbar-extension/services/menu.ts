import { appConfig, container, serviceIds, store } from '@pimcore/studio-ui-bundle/app';
import { type MainNavRegistry } from '@pimcore/studio-ui-bundle/modules/app';

export const WIDGET_NAME = 'basilicom-toolbar-extension-iframe';

/** One entry of the bundle configuration, see Configuration.php. */
interface MenuItem {
    label: string
    url?: string | null
    studio_icon?: string | null
    new_window?: boolean
    menu?: Record<string, MenuItem> | MenuItem[]
}

type MenuConfig = Partial<Record<MenuKey, Record<string, MenuItem> | MenuItem[]>>;

type MenuKey = 'main_toolbar' | 'file_menu' | 'extras_menu' | 'settings_menu';

/**
 * Where the menus of the Admin UI Classic go in Pimcore Studio. The entries of "main_toolbar" become entries
 * of their own on the first level of the main navigation.
 */
const ROOTS: Record<MenuKey, string | null> = {
    main_toolbar: null,
    file_menu: 'QuickAccess',
    extras_menu: 'DataManagement',
    settings_menu: 'System',
};

/** The main navigation of Pimcore Studio takes four levels at most. */
const MAX_DEPTH = 4;

/** The first entries of Pimcore have an order below 1000, ours come behind them. */
const ORDER_START = 2000;

/**
 * An icon name of Pimcore Studio ("info-circle") or the path to an SVG ("/bundles/app/icons/server.svg").
 */
const toIcon = (icon: string | null | undefined): { type: 'name' | 'path', value: string } | undefined => {
    if (icon === null || icon === undefined || icon === '') {
        return undefined;
    }

    return { type: icon.includes('/') ? 'path' : 'name', value: icon };
};

/** PHP sends an empty menu as [] instead of {}. */
const entries = (menu: Record<string, MenuItem> | MenuItem[] | undefined): Array<[string, MenuItem]> => (
    menu === undefined || Array.isArray(menu) ? [] : Object.entries(menu)
);

/** A level of the path, "/" would start a new one. */
const segment = (key: string): string => `basilicom-toolbar-${key.replace(/\//g, '-')}`;

const register = (registry: MainNavRegistry, path: string, item: MenuItem, order: number): void => {
    if (path.split('/').length > MAX_DEPTH) {
        console.warn('Basilicom Toolbar Extension: Pimcore Studio shows four menu levels at most, skipped', path);
        return;
    }

    const children = entries(item.menu);
    const icon = toIcon(item.studio_icon);
    const url = item.url ?? '';

    if (children.length > 0) {
        registry.registerMainNavItem({ path, label: item.label, icon, order });
        children.forEach(([key, child], index) => {
            register(registry, `${path}/${segment(key)}`, child, index + 1);
        });

        return;
    }

    if (url === '') {
        return;
    }

    if (item.new_window === true) {
        registry.registerMainNavItem({
            path,
            label: item.label,
            icon,
            order,
            useCustomMainNavItem: () => ({
                onClick: () => { window.open(url, '_blank', 'noopener'); },
            }),
        });

        return;
    }

    registry.registerMainNavItem({
        path,
        label: item.label,
        icon,
        order,
        widgetConfig: {
            name: item.label,
            // a fixed id: a second click shows the open tab instead of a new one
            id: `basilicom-toolbar-extension-${path}`,
            component: WIDGET_NAME,
            config: {
                label: item.label,
                icon: icon ?? { type: 'name', value: 'info-circle' },
                url,
            },
        },
    });
};

const registerMenu = (config: MenuConfig): void => {
    const registry = container.get<MainNavRegistry>(serviceIds.mainNavRegistry);

    (Object.keys(ROOTS) as MenuKey[]).forEach((menuKey) => {
        const root = ROOTS[menuKey];
        entries(config[menuKey]).forEach(([key, item], index) => {
            const path = root === null ? segment(key) : `${root}/${segment(key)}`;
            register(registry, path, item, ORDER_START + index);
        });
    });
};

/**
 * Loads the menu once a user is logged in. The configuration is only given to logged-in users, and Pimcore Studio
 * starts the plugins before the login.
 */
export const loadMenuOnLogin = (): void => {
    let loading = false;

    const tryLoad = (): void => {
        const state = store.getState() as { auth?: { id?: number } };
        if (loading || (state.auth?.id ?? 0) <= 0) {
            return;
        }

        loading = true;
        unsubscribe();

        fetch(`${appConfig.apiPrefix}/basilicom-toolbar-extension/config`, { credentials: 'same-origin' })
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                registerMenu(await response.json() as MenuConfig);
            })
            .catch((error: unknown) => {
                console.error('Basilicom Toolbar Extension: the menu could not be loaded', error);
            });
    };

    const unsubscribe = store.subscribe(tryLoad);
    tryLoad();
};
