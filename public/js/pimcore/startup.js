pimcore.registerNS("pimcore.plugin.BasilicomServicesDashboards");

pimcore.plugin.BasilicomServicesDashboards = Class.create({

    initialize: function () {
        if (pimcore.events.preMenuBuild !== undefined) {
            // Pimcore 11 and 12: the menu is built from a configuration that plugins may extend
            document.addEventListener(pimcore.events.preMenuBuild, this.preMenuBuild.bind(this));
        } else {
            // Pimcore 10: the menus are built already, the entries are added to them afterwards
            document.addEventListener(pimcore.events.pimcoreReady, this.extendLegacyMenu.bind(this));
        }
    },

    /**
     * Pimcore 10 has no preMenuBuild event. Its menus are Ext.menu.Menu objects of the toolbar, and the
     * entries of the main toolbar are list items in the sidebar.
     */
    extendLegacyMenu: function () {
        const toolbar = pimcore.globalmanager.get("layout_toolbar");
        const config = pimcore.basilicomToolbarExtensionConfig;

        if (!toolbar || !config) {
            return;
        }

        const existingMenus = {
            file_menu: toolbar.fileMenu,
            extras_menu: toolbar.extrasMenu,
            settings_menu: toolbar.settingsMenu
        };

        for (let configKey in existingMenus) {
            // a menu the perspective hides does not exist
            if (existingMenus[configKey] && Object.keys(config[configKey] || {}).length > 0) {
                existingMenus[configKey].add(this.processNestedMenuItems(config[configKey]));
            }
        }

        const navigation = Ext.get("pimcore_navigation");
        const anchor = document.getElementById("pimcore_menu_maintenance");
        if (!navigation || !anchor) {
            return;
        }

        for (let menuEntry in config.main_toolbar || {}) {
            this.addLegacyToolbarItem(anchor, menuEntry, config.main_toolbar[menuEntry]);
        }

        pimcore.helpers.initMenuTooltips();
    },

    addLegacyToolbarItem: function (anchor, menuEntry, firstLevelNav) {
        const item = document.createElement("li");
        item.id = "pimcore_menu_basilicom_navigation_extension_" + menuEntry;
        item.className = "pimcore_menu_item";
        item.setAttribute("data-menu-tooltip", t(firstLevelNav.label));

        // the icon classes of Pimcore set a background image
        const icon = document.createElement("span");
        icon.className = firstLevelNav.iconCls || "";
        icon.style.cssText = "position:absolute;top:12px;left:18px;width:24px;height:24px;"
            + "background-size:24px 24px;background-position:center;background-repeat:no-repeat;pointer-events:none;";
        item.appendChild(icon);

        anchor.parentNode.insertBefore(item, anchor);

        const el = Ext.get(item);
        const menuItems = this.processNestedMenuItems(firstLevelNav.menu || {});

        if (menuItems.length <= 0) {
            el.on("mousedown", function () {
                this.openService({
                    handlerData: Ext.apply({}, firstLevelNav, {key: menuEntry})
                });
            }.bind(this));

            return;
        }

        const menu = new Ext.menu.Menu({
            items: menuItems,
            shadow: false,
            cls: "pimcore_navigation_flyout"
        });

        const showMenu = function () {
            const offsets = el.getOffsetsTo(Ext.getBody());
            offsets[0] = 60;
            menu.showAt(offsets);
        };

        el.on("mousedown", function (e) {
            e.stopEvent();
            if (menu.hidden) {
                showMenu();
            } else {
                menu.hide();
            }
        });

        // like the menus of Pimcore: once one is open, moving over another one opens that instead
        el.on("mouseenter", function () {
            if (Ext.menu.MenuMgr.hideAll()) {
                showMenu();
            }
        });
    },

    preMenuBuild: function (e) {
        let pimcoreMenu = e.detail.menu;
        const perspectiveCfg = pimcore.globalmanager.get("perspective");
        const config = pimcore.basilicomToolbarExtensionConfig;

        if (Object.keys(config.main_toolbar).length > 0) {
            this.attachToToolbar(pimcoreMenu, config);
        }

        if (pimcoreMenu.extras && perspectiveCfg.inToolbar("extras")) {
            if (Object.keys(config.extras_menu).length > 0) {
                this.attachToExistingNode(pimcoreMenu.extras, config.extras_menu);
            }
        }

        if (pimcoreMenu.settings && perspectiveCfg.inToolbar("settings")) {
            if (Object.keys(config.settings_menu).length > 0) {
                this.attachToExistingNode(pimcoreMenu.settings, config.settings_menu);
            }
        }

        if (pimcoreMenu.file && perspectiveCfg.inToolbar("file")) {
            if (Object.keys(config.file_menu).length > 0) {
                this.attachToExistingNode(pimcoreMenu.file, config.file_menu);
            }
        }
    },

    attachToToolbar: function(pimcoreMenu, config) {

        for (let menuEntry in config.main_toolbar) {
            const firstLevelNav = config.main_toolbar[menuEntry];

            let menuItems = this.processNestedMenuItems(firstLevelNav.menu);
            let handler = this.showMenu;
            if (menuItems.length <= 0) {
                handler = function () {
                    this.openService({
                        handlerData: Ext.apply({}, firstLevelNav, {
                            key: menuEntry
                        })
                    })
                }.bind(this);
            }

            pimcoreMenu['basilicom_navigation_extension_' + menuEntry] = {
                label: t(firstLevelNav.label),
                iconCls: firstLevelNav.iconCls,
                items: menuItems,
                shadow: false,
                noSubmenus: !menuItems.length > 0,
                handler: handler,
                cls: "pimcore_navigation_flyout",
            };
        }
    },

    attachToExistingNode: function (node, config) {
        let menuItems = this.processNestedMenuItems(config);
        for( let i = 0; i < menuItems.length; i++ ) {
            node.items.push(menuItems[i]);
        }
    },

    processNestedMenuItems: function (menu, depth = 0) {
        let items = [];
        if (menu.length !== 0) {

            for (let currentNavKey in menu) {
                let currentNavItem = menu[currentNavKey];
                let subMenu = null;

                if (currentNavItem.menu !== undefined && currentNavItem.menu.length !== 0) {
                    subMenu = {
                        cls: "pimcore_navigation_flyout",
                        shadow: false,
                        items: this.processNestedMenuItems(currentNavItem.menu, depth + 1)
                    }
                }

                items.push({
                    text: currentNavItem.label,
                    iconCls: currentNavItem.iconCls,
                    itemId: 'basilicom_navigation_extension_' + depth + '_' + currentNavKey,
                    handlerData: Ext.apply({}, currentNavItem, {
                        key: currentNavKey
                    }),
                    handler: subMenu ? this.showSubMenu : this.openService,
                    menu: subMenu
                });
            }
        }

        return items;
    },

    openService: function (e) {
        let data = e.handlerData;
        if (data.new_window) {
            window.open(data.url);
        } else {
            pimcore.helpers.openGenericIframeWindow('BasilicomServicesDashboards_' + data.key, data.url, data.iconCls, data.label);
        }
    }
});

new pimcore.plugin.BasilicomServicesDashboards();
