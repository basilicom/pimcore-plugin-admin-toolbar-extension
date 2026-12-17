import { type AbstractModule } from '@pimcore/studio-ui-bundle';
import { container, serviceIds } from '@pimcore/studio-ui-bundle/app';
import { type WidgetRegistry } from '@pimcore/studio-ui-bundle/modules/widget-manager';
import { IframeWidget } from '../components/iframe-widget';
import { loadMenuOnLogin, WIDGET_NAME } from '../services/menu';

/**
 * Adds the menu entries of the bundle configuration to the main navigation of Pimcore Studio.
 */
export const ToolbarExtensionModule: AbstractModule = {
    onInit: (): void => {
        const widgetRegistry = container.get<WidgetRegistry>(serviceIds.widgetManager);
        widgetRegistry.registerWidget({
            name: WIDGET_NAME,
            component: IframeWidget,
        });

        loadMenuOnLogin();
    },
};
