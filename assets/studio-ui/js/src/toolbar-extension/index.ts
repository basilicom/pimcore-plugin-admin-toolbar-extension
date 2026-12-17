import { type IAbstractPlugin } from '@pimcore/studio-ui-bundle';
import { ToolbarExtensionModule } from './modules/toolbar-extension-module';

export const ToolbarExtensionPlugin: IAbstractPlugin = {
    name: 'BasilicomToolbarExtensionPlugin',

    onStartup ({ moduleSystem }) {
        moduleSystem.registerModule(ToolbarExtensionModule);
    },
};
