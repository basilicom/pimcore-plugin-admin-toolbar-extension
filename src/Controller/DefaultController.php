<?php

namespace Basilicom\ToolbarExtension\Controller;

use Basilicom\ToolbarExtension\Service\ConfigReaderService;
use Pimcore\Controller\FrontendController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

/**
 * The routes are added by Basilicom\ToolbarExtension\Routing\RouteLoader.
 */
class DefaultController extends FrontendController
{
    public function jsConfig(ConfigReaderService $config): Response
    {
        return new Response(
            sprintf(
                'pimcore.basilicomToolbarExtensionConfig = %s;',
                $config->getConfigAsJson()
            ),
            Response::HTTP_OK,
            ['Content-Type' => 'application/javascript']
        );
    }

    public function customCss(ConfigReaderService $config): Response
    {
        return new Response(
            $config->getCustomCss(),
            Response::HTTP_OK,
            ['Content-Type' => 'text/css']
        );
    }

    /**
     * The menu entries for Pimcore Studio, below the Studio API prefix and so behind the Studio firewall.
     */
    public function studioConfig(ConfigReaderService $config): JsonResponse
    {
        // the Studio access_control usually covers this already, the menu never goes to anonymous visitors
        $this->denyAccessUnlessGranted('ROLE_PIMCORE_USER');

        return JsonResponse::fromJsonString($config->getConfigAsJson());
    }

    public function demo(): Response
    {
        return new Response('It works!');
    }
}
