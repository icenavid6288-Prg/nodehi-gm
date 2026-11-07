<?php

return [
    'default' => env('DB_CONNECTION', 'mongodb'),

    'connections' => [
        'mongodb' => [
            'driver' => 'mongodb',
            'dsn' => env('MONGODB_URI', 'mongodb://127.0.0.1:27017'),
            'database' => env('MONGODB_DATABASE', 'nodehi_store'),
            'storage_path' => database_path('mongodb'),
            'options' => [
                'appname' => 'nodehi-laravel-store',
            ],
        ],

        'nosql' => [
            'driver' => 'nosql_document',
            'database' => database_path('mongodb'),
        ],
    ],
];
