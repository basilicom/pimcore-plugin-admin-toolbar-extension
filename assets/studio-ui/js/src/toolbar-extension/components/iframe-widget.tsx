import React from 'react';

interface IframeWidgetProps {
    url?: string
    label?: string
}

/**
 * The page of a menu entry in a tab of Pimcore Studio, like the iframe panel of the Admin UI Classic.
 */
export const IframeWidget = ({ url, label }: IframeWidgetProps): React.JSX.Element => (
    <iframe
        src={ url }
        style={ { display: 'block', width: '100%', height: '100%', border: 0 } }
        title={ label ?? url ?? '' }
    />
);
