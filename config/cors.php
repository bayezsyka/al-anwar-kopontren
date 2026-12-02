<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Konfigurasi CORS Katalog Publik Kopontren
    |--------------------------------------------------------------------------
    */

    'paths' => ['api/*', 'storage/*'],

    'allowed_methods' => ['GET', 'HEAD', 'OPTIONS'],

    'allowed_origins' => ['*'],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['Content-Type', 'Accept', 'Origin', 'X-Requested-With'],

    'exposed_headers' => [],

    'max_age' => 3600,

    'supports_credentials' => false,

];
