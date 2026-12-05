<?php
// Copy to config.php and fill in. Place the real file ONE LEVEL ABOVE public_html
// (e.g. /home/USER/domains/jweil.com/config.php). Never commit it.
return [
    'to'            => 'leads@example.com',          // recipient of inquiries
    'from'          => 'website@example.com',        // sender; mailbox/domain on this server
    'secret'        => 'CHANGE_ME_long_random_string', // HMAC key, e.g. `openssl rand -hex 32`
    'rate_dir'      => '/home/USER/domains/example.com/ratelimit', // outside public_html, writable by PHP
    'rate_limit'    => 5,                            // submissions per IP...
    'rate_window'   => 3600,                         // ...per this many seconds
    'allowed_hosts' => ['example.com', 'www.example.com'], // accepted Origin/Referer hosts
];
