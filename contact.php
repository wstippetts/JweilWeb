<?php
declare(strict_types=1);

/*
 * Contact form handler.
 *   GET  contact.php?token=1  -> JSON {"ts":"<signed timestamp>"}  (the form on /become-a-customer/ fetches this)
 *   POST contact.php          -> validates, mails leads, redirects (303) or returns JSON
 */

// ---- Config -----------------------------------------------------------
// Real config lives one level above public_html; ./config.php is a local-dev fallback
// (blocked from the web by .htaccess).
$config = null;
foreach ([__DIR__ . '/../config.php', __DIR__ . '/config.php'] as $file) {
    if (is_file($file)) {
        $config = require $file;
        break;
    }
}
if (!is_array($config) || empty($config['to']) || empty($config['from']) || empty($config['secret'])) {
    http_response_code(500);
    header('Content-Type: text/plain; charset=UTF-8');
    exit('Server configuration error.');
}

const MIN_FILL_SECONDS = 3;
const MAX_AGE_SECONDS  = 7200;
const TYPES = ['Restaurant', 'School/District', 'Healthcare/Senior living', 'Day care',
               'Hotel/Hospitality', 'Caterer', 'Other'];

$secret      = (string) $config['secret'];
$rateLimit   = (int) ($config['rate_limit'] ?? 5);
$rateWindow  = (int) ($config['rate_window'] ?? 3600);
$allowedHost = array_map('strtolower', (array) ($config['allowed_hosts'] ?? ['jweil.com', 'www.jweil.com']));

// ---- Helpers ----------------------------------------------------------
function sign_ts(int $t, string $secret): string
{
    return $t . '.' . hash_hmac('sha256', (string) $t, $secret);
}

function ts_age(string $value, string $secret): ?int
{
    if (!preg_match('/^(\d{9,11})\.([0-9a-f]{64})$/', $value, $m)) {
        return null;
    }
    if (!hash_equals(hash_hmac('sha256', $m[1], $secret), $m[2])) {
        return null;
    }
    return time() - (int) $m[1];
}

function clean_line(string $s): string
{
    return trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', $s));
}

function clean_text(string $s): string
{
    $s = str_replace(["\r\n", "\r"], "\n", $s);
    return trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $s));
}

function len(string $s): int
{
    return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s);
}

function wants_json(): bool
{
    return strtolower($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'fetch';
}

function respond_json(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_SLASHES);
    exit;
}

function redirect(string $to): never
{
    header('Cache-Control: no-store');
    header('Location: ' . $to, true, 303);
    exit;
}

function fail(array $errors, int $status = 422): never
{
    if (wants_json()) {
        respond_json(['ok' => false, 'errors' => $errors], $status);
    }
    redirect('/become-a-customer/?error=1');
}

function same_origin(array $allowedHosts): bool
{
    $source = $_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '';
    if ($source === '') {
        return false;
    }
    $parts = parse_url($source);
    return is_array($parts)
        && ($parts['scheme'] ?? '') === 'https'
        && in_array(strtolower($parts['host'] ?? ''), $allowedHosts, true);
}

/** Sliding-window per-IP limiter. Returns true if the request is allowed (and records it). */
function rate_ok(string $dir, string $ip, int $max, int $window): bool
{
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
        return true; // fail open rather than lose leads if the directory is unusable
    }
    $fh = @fopen($dir . '/' . hash('sha256', $ip) . '.json', 'c+');
    if (!$fh) {
        return true;
    }
    flock($fh, LOCK_EX);
    $hits = json_decode((string) stream_get_contents($fh), true);
    $now  = time();
    $hits = array_values(array_filter(is_array($hits) ? $hits : [], fn($t) => is_int($t) && $t > $now - $window));
    $ok   = count($hits) < $max;
    if ($ok) {
        $hits[] = $now;
        ftruncate($fh, 0);
        rewind($fh);
        fwrite($fh, json_encode($hits));
    }
    flock($fh, LOCK_UN);
    fclose($fh);
    return $ok;
}

// ---- Token endpoint ---------------------------------------------------
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET' && isset($_GET['token'])) {
    respond_json(['ts' => sign_ts(time(), $secret)]);
}

if ($method !== 'POST') {
    header('Allow: POST, GET');
    http_response_code(405);
    exit;
}

// ---- Request checks ---------------------------------------------------
if (!same_origin($allowedHost)) {
    http_response_code(403);
    if (wants_json()) {
        respond_json(['ok' => false, 'errors' => ['form' => 'forbidden']], 403);
    }
    exit('Forbidden');
}

$in = static fn(string $k): string => isset($_POST[$k]) && is_string($_POST[$k]) ? $_POST[$k] : '';

// Honeypot: pretend success so bots learn nothing.
if ($in('website_url') !== '') {
    if (wants_json()) {
        respond_json(['ok' => true, 'redirect' => '/thank-you.html']);
    }
    redirect('/thank-you.html');
}

$errors = [];

$age = ts_age($in('ts'), $secret);
if ($age === null || $age > MAX_AGE_SECONDS) {
    $errors['form'] = 'expired';
} elseif ($age < MIN_FILL_SECONDS) {
    $errors['form'] = 'too_fast';
}

$name     = clean_line($in('name'));
$business = clean_line($in('business'));
$email    = clean_line($in('email'));
$phone    = clean_line($in('phone'));
$city     = clean_line($in('city'));
$type     = clean_line($in('type'));
$message  = clean_text($in('message'));

if ($name === '' || len($name) > 100) {
    $errors['name'] = 'required';
}
if (len($business) > 150) {
    $errors['business'] = 'too_long';
}
if (len($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'invalid';
}
if ($phone !== '' && (len($phone) > 30 || !preg_match('/^[0-9 ()+.\-x]{7,30}$/i', $phone))) {
    $errors['phone'] = 'invalid';
}
if (len($city) > 100) {
    $errors['city'] = 'too_long';
}
if ($type !== '' && !in_array($type, TYPES, true)) {
    $errors['type'] = 'invalid';
}
if ($message === '' || len($message) > 5000) {
    $errors['message'] = 'required';
}

if ($errors) {
    fail($errors);
}

// ---- Rate limit -------------------------------------------------------
$rateDir = (string) ($config['rate_dir'] ?? (__DIR__ . '/../jweil-ratelimit'));
if (!rate_ok($rateDir, $_SERVER['REMOTE_ADDR'] ?? 'unknown', $rateLimit, $rateWindow)) {
    fail(['form' => 'rate_limited'], 429);
}

// ---- Send -------------------------------------------------------------
$from    = clean_line((string) $config['from']);
$to      = clean_line((string) $config['to']);
$subject = '=?UTF-8?B?' . base64_encode('Website inquiry: ' . ($business !== '' ? $business : $name)) . '?=';

$body = "New website inquiry\n\n"
    . "Name: $name\n"
    . "Business: $business\n"
    . "Type: $type\n"
    . "Email: $email\n"
    . "Phone: " . ($phone !== '' ? $phone : '-') . "\n"
    . "City: " . ($city !== '' ? $city : '-') . "\n\n"
    . "Message:\n$message\n\n"
    . "--\nSent " . gmdate('Y-m-d H:i') . ' UTC from IP ' . ($_SERVER['REMOTE_ADDR'] ?? '?') . "\n";

$headers = [
    'From'         => 'J Weil Website <' . $from . '>',
    'Reply-To'     => '=?UTF-8?B?' . base64_encode($name) . '?= <' . $email . '>',
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => '8bit',
];

$sent = mail($to, $subject, $body, $headers, '-f' . escapeshellarg($from));

if (!$sent) {
    error_log('contact.php: mail() failed');
    fail(['form' => 'send_failed'], 500);
}

if (wants_json()) {
    respond_json(['ok' => true, 'redirect' => '/thank-you.html']);
}
redirect('/thank-you.html');
