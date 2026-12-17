import React from 'react';
interface IframeWidgetProps {
    url?: string;
    label?: string;
}
/**
 * The page of a menu entry in a tab of Pimcore Studio, like the iframe panel of the Admin UI Classic.
 */
export declare const IframeWidget: ({ url, label }: IframeWidgetProps) => React.JSX.Element;
export {};
