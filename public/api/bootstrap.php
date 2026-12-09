<?php
/**
 * Shared helpers for the Boiler Line Design admin API.
 * This file is only ever included by the endpoint scripts next to it.
 */
declare(strict_types=1);

if (!defined('BLD_API')) {
    http_response_code(403);
    exit;
}

const BLD_MAX_JSON_BYTES   = 3000000;   // largest content.json we will accept
const BLD_MAX_UPLOAD_BYTES = 15000000;  // largest upload we will accept
const BLD_SESSION_SECONDS  = 28800;     // 8 hours of inactivity
const BLD_MAX_BACKUPS      = 40;

/* --------------------------------------------------------------------------
 * Output helpers
 * ------------------------------------------------------------------------ */

function json_out($data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(int $status, string $message): void
{
    json_out(['error' => $message], $status);
}

function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > BLD_MAX_JSON_BYTES) {
        fail(413, 'The request is too large.');
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        fail(400, 'The request body must be valid JSON.');
    }
    return $data;
}

/* --------------------------------------------------------------------------
 * Storage
 * ------------------------------------------------------------------------ */

/** The folder that holds the site's public files (the folder above /api). */
function web_root(): string
{
    return dirname(__DIR__);
}

/**
 * Private storage for users, sessions, backups and the saved content.
 * Order of preference:
 *   1. the BLD_DATA_DIR environment variable
 *   2. Cloudways' private_html folder, which sits outside the web root
 *   3. a protected cms-private folder inside the web root
 */
function data_dir(): string
{
    static $dir = null;
    if ($dir !== null) {
        return $dir;
    }

    $env = getenv('BLD_DATA_DIR');
    if ($env) {
        $candidate = rtrim($env, '/\\');
    } else {
        $private = dirname(web_root()) . '/private_html';
        $candidate = (is_dir($private) && is_writable($private))
            ? $private . '/bld-cms'
            : web_root() . '/cms-private';
    }

    foreach ([$candidate, $candidate . '/sessions', $candidate . '/backups'] as $d) {
        if (!is_dir($d) && !@mkdir($d, 0750, true) && !is_dir($d)) {
            fail(500, 'The server could not create its storage folder. Check folder permissions.');
        }
    }

    // Belt and braces: if storage lives inside the web root, refuse all web access to it.
    $htaccess = $candidate . '/.htaccess';
    if (!file_exists($htaccess)) {
        @file_put_contents(
            $htaccess,
            "Require all denied\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n"
        );
    }

    return $dir = $candidate;
}

function write_atomic(string $path, string $data): void
{
    $tmp = $path . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (file_put_contents($tmp, $data, LOCK_EX) === false) {
        fail(500, 'The server could not save the file.');
    }
    if (!@rename($tmp, $path)) {
        @unlink($tmp);
        fail(500, 'The server could not save the file.');
    }
}

function read_json_file(string $path, $default)
{
    if (!is_file($path)) {
        return $default;
    }
    $data = json_decode((string) file_get_contents($path), true);
    return $data === null ? $default : $data;
}

function write_json_file(string $path, $data): void
{
    write_atomic($path, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
}

/** Runs $fn while holding an exclusive lock, so two editors cannot save at once. */
function with_lock(callable $fn)
{
    $handle = fopen(data_dir() . '/.lock', 'c');
    if (!$handle) {
        fail(500, 'The server could not take a save lock.');
    }
    flock($handle, LOCK_EX);
    try {
        return $fn();
    } finally {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
}

function content_path(): string
{
    return data_dir() . '/content.json';
}

function content_version(): string
{
    return is_file(content_path()) ? sha1_file(content_path()) : '';
}

function audit(string $action, ?array $user = null): void
{
    $who = $user['email'] ?? 'anonymous';
    $line = gmdate('c') . "\t" . $who . "\t" . $action . "\t" . ($_SERVER['REMOTE_ADDR'] ?? '') . "\n";
    @file_put_contents(data_dir() . '/audit.log', $line, FILE_APPEND | LOCK_EX);
}

/* --------------------------------------------------------------------------
 * Users
 * ------------------------------------------------------------------------ */

/** Account created automatically the first time the dashboard is used. */
const BLD_DEFAULT_USER     = 'admin';
const BLD_DEFAULT_PASSWORD = 'DEVnahbPURDUE';

function load_users(): array
{
    $users = read_json_file(data_dir() . '/users.json', []);
    if (count($users) === 0) {
        // First run (or users.json was deleted): create the default administrator.
        $users = [[
            'id'      => bin2hex(random_bytes(8)),
            'email'   => BLD_DEFAULT_USER,
            'name'    => 'NAHB Admin',
            'role'    => 'admin',
            'hash'    => password_hash(BLD_DEFAULT_PASSWORD, PASSWORD_DEFAULT),
            'created' => gmdate('c'),
        ]];
        write_json_file(data_dir() . '/users.json', $users);
    }
    return $users;
}

function save_users(array $users): void
{
    write_json_file(data_dir() . '/users.json', array_values($users));
}

function public_user(array $user): array
{
    return [
        'id'    => $user['id'],
        'email' => $user['email'],
        'name'  => $user['name'],
        'role'  => $user['role'],
    ];
}

function valid_email(string $email): bool
{
    return (bool) filter_var($email, FILTER_VALIDATE_EMAIL) && strlen($email) <= 190;
}

function check_password_strength(string $password): void
{
    if (strlen($password) < 10) {
        fail(422, 'Passwords must be at least 10 characters long.');
    }
}

/* --------------------------------------------------------------------------
 * Sessions and CSRF
 * ------------------------------------------------------------------------ */

function is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
}

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_save_path(data_dir() . '/sessions');
    session_name('bld_admin');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'secure'   => is_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();

    if (isset($_SESSION['last']) && time() - (int) $_SESSION['last'] > BLD_SESSION_SECONDS) {
        $_SESSION = [];
        session_regenerate_id(true);
    }
    $_SESSION['last'] = time();

    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
}

function prune_old_sessions(): void
{
    foreach (glob(data_dir() . '/sessions/sess_*') ?: [] as $file) {
        if (filemtime($file) < time() - BLD_SESSION_SECONDS * 2) {
            @unlink($file);
        }
    }
}

function current_user(): ?array
{
    start_session();
    if (empty($_SESSION['uid'])) {
        return null;
    }
    foreach (load_users() as $user) {
        if ($user['id'] === $_SESSION['uid']) {
            return $user;
        }
    }
    return null;
}

/** Requires POST requests to carry the session's CSRF token and a same-site origin. */
function require_csrf(): void
{
    start_session();
    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($sent) || !hash_equals((string) ($_SESSION['csrf'] ?? ''), $sent)) {
        fail(403, 'Your session has expired. Please reload the page and sign in again.');
    }
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '') {
        $host = parse_url($origin, PHP_URL_HOST);
        if (!is_string($host) || strcasecmp($host, explode(':', $_SERVER['HTTP_HOST'] ?? '')[0]) !== 0) {
            fail(403, 'Cross-site requests are not allowed.');
        }
    }
}

function require_user(bool $adminOnly = false): array
{
    $user = current_user();
    if (!$user) {
        fail(401, 'Please sign in.');
    }
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        require_csrf();
    }
    if ($adminOnly && $user['role'] !== 'admin') {
        fail(403, 'Only administrators can do that.');
    }
    return $user;
}

/* --------------------------------------------------------------------------
 * Login throttling
 * ------------------------------------------------------------------------ */

function throttle_key(string $email): string
{
    return sha1(strtolower($email) . '|' . ($_SERVER['REMOTE_ADDR'] ?? ''));
}

function throttle_check(string $email): void
{
    $all = read_json_file(data_dir() . '/throttle.json', []);
    $entry = $all[throttle_key($email)] ?? null;
    if ($entry && ($entry['until'] ?? 0) > time()) {
        $minutes = (int) ceil(($entry['until'] - time()) / 60);
        fail(429, "Too many failed attempts. Try again in $minutes minute(s).");
    }
}

function throttle_fail(string $email): void
{
    $path = data_dir() . '/throttle.json';
    $all = read_json_file($path, []);
    $key = throttle_key($email);
    $entry = $all[$key] ?? ['count' => 0, 'until' => 0];
    $entry['count']++;
    if ($entry['count'] >= 5) {
        $entry['until'] = time() + 900;
        $entry['count'] = 0;
    }
    $all[$key] = $entry;
    // Drop stale entries so the file stays small.
    foreach ($all as $k => $e) {
        if (($e['until'] ?? 0) < time() - 3600 && ($e['count'] ?? 0) === 0) {
            unset($all[$k]);
        }
    }
    write_json_file($path, $all);
}

function throttle_clear(string $email): void
{
    $path = data_dir() . '/throttle.json';
    $all = read_json_file($path, []);
    unset($all[throttle_key($email)]);
    write_json_file($path, $all);
}
