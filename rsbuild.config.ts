import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { pluginGenerateEntrypoints } from '@pimcore/studio-ui-bundle/rsbuild/plugins';
import { createDynamicRemote } from '@pimcore/studio-ui-bundle/rsbuild/utils';
import path from 'path';
import fs from 'fs';
import { v4 } from 'uuid';
import packages from './package.json';

// The build of the Pimcore Studio plugin. The Admin UI Classic script (public/js/pimcore) needs no build.
const buildRoot = path.resolve(__dirname, 'public', 'studio', 'build');
const buildId = v4();
const buildPath = path.resolve(buildRoot, buildId);

// every build gets its own folder, so the one before has to go
if (fs.existsSync(buildRoot)) {
    fs.readdirSync(buildRoot).forEach((file) => {
        fs.rmSync(path.resolve(buildRoot, file), { recursive: true });
    });
}

fs.mkdirSync(buildPath, { recursive: true });

export default defineConfig({
    mode: (process.env.NODE_ENV === 'production') ? 'production' : 'development',
    server: {
        publicDir: false,
    },
    source: {
        entry: {
            main: './assets/studio-ui/js/src/main.ts',
        },
        decorators: {
            version: 'legacy',
        },
    },
    output: {
        manifest: true,
        assetPrefix: '/bundles/pimcorepluginadmintoolbarextension/studio/build/' + buildId,
        distPath: {
            root: buildPath,
        },
        cleanDistPath: false,
    },
    plugins: [
        pluginReact(),
        pluginGenerateEntrypoints(),
        pluginModuleFederation({
            name: 'pimcore_plugin_admin_toolbar_extension_bundle',
            filename: 'static/js/remoteEntry.js',
            exposes: {
                '.': './assets/studio-ui/js/src/plugins.ts',
            },
            remotes: {
                '@pimcore/studio-ui-bundle': createDynamicRemote('pimcore_studio_ui_bundle'),
            },
            shared: {
                ...packages.dependencies,
                react: { singleton: true, eager: true, requiredVersion: false },
                'react-dom': { singleton: true, eager: true, requiredVersion: false },
            },
        }),
    ],
    tools: {
        bundlerChain: (chain) => {
            chain.output.uniqueName('pimcore_plugin_admin_toolbar_extension_bundle');
        },
    },
});
