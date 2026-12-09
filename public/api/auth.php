<?php
/**
 * Authentication endpoint.
 *   GET  ?action=status    who is signed in, CSRF token, whether first-run setup is needed
 *   POST ?action=setup     create the first administrator (needs the one-time setup code)
 *   POST ?action=login
 *   POST ?action=logout
 *   POST ?action=password  change your own password
 */
declare(strict_types=1);
define('BLD_API', true);
require __DIR__ . '/bootstrap.php';

$action = $_GET['action'] ?? 'status';
$method = $_SERVER['REQUEST_METHOD'];

function setup_code_path(): string
{
    return data_dir() . '/SETUP-CODE.txt';
}

/** Makes sure a one-time setup code exists while no users do. */
function ensure_setup_code(): void
{
    if (!is_file(setup_code_path())) {
        $code = strtoupper(bin2hex(random_bytes(5)));
        write_atomic(
            setup_code_path(),
            "Enter this code on the /admin page to create the first administrator account:\n\n$code\n"
        );
    }
}

function read_setup_code(): string
{
    $text = is_file(setup_code_path()) ? (string) file_get_contents(setup_code_path()) : '';
    return preg_match('/\b([A-F0-9]{10})\b/', $text, $m) ? $m[1] : '';
}

if ($action === 'status' && $method === 'GET') {
    $users = load_users();
    $needsSetup = count($users) === 0;
    if ($needsSetup) {
        ensure_setup_code();
    }
    $user = current_user();
    json_out([
        'user'       => $user ? public_user($user) : null,
        'csrf'       => $_SESSION['csrf'] ?? '',
        'needsSetup' => $needsSetup,
        // Tell the admin where to find the code, without revealing it.
        'setupHint'  => $needsSetup ? 'The setup code is in the file ' . basename(data_dir()) . '/SETUP-CODE.txt on the server.' : null,
    ]);
}

if ($method !== 'POST') {
    fail(405, 'Method not allowed.');
}

start_session();
require_csrf();
$body = read_json_body();

if ($action === 'setup') {
    if (count(load_users()) > 0) {
        fail(409, 'Setup has already been completed.');
    }
    throttle_check('setup');
    $expected = read_setup_code();
    $given = strtoupper(trim((string) ($body['code'] ?? '')));
    if ($expected === '' || !hash_equals($expected, $given)) {
        throttle_fail('setup');
        fail(403, 'That setup code is not correct.');
    }
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $name = trim((string) ($body['name'] ?? ''));
    $password = (string) ($body['password'] ?? '');
    if (!valid_email($email) || $name === '') {
        fail(422, 'Enter your name and a valid email address.');
    }
    check_password_strength($password);

    $user = [
        'id'      => bin2hex(random_bytes(8)),
        'email'   => $email,
        'name'    => mb_substr($name, 0, 80),
        'role'    => 'admin',
        'hash'    => password_hash($password, PASSWORD_DEFAULT),
        'created' => gmdate('c'),
    ];
    save_users([$user]);
    @unlink(setup_code_path());
    session_regenerate_id(true);
    $_SESSION['uid'] = $user['id'];
    audit('setup: created first administrator', $user);
    json_out(['user' => public_user($user), 'csrf' => $_SESSION['csrf']]);
}

if ($action === 'login') {
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');
    throttle_check($email);

    $found = null;
    foreach (load_users() as $user) {
        if ($user['email'] === $email) {
            $found = $user;
            break;
        }
    }
    // Always run a hash comparison so response time does not reveal which emails exist.
    $hash = $found['hash'] ?? '$2y$10$usesomesillystringforsaltandotherwiseitfails.xxxxxxxxxxxxxxxxxxx';
    $ok = password_verify($password, $hash) && $found !== null;

    if (!$ok) {
        throttle_fail($email);
        audit('login failed for ' . $email);
        fail(401, 'The email or password is not correct.');
    }

    throttle_clear($email);
    prune_old_sessions();
    session_regenerate_id(true);
    $_SESSION['uid'] = $found['id'];
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
    audit('login', $found);
    json_out(['user' => public_user($found), 'csrf' => $_SESSION['csrf']]);
}

if ($action === 'logout') {
    $user = current_user();
    if ($user) {
        audit('logout', $user);
    }
    $_SESSION = [];
    session_destroy();
    json_out(['ok' => true]);
}

if ($action === 'password') {
    $user = require_user();
    $current = (string) ($body['current'] ?? '');
    $new = (string) ($body['new'] ?? '');
    if (!password_verify($current, $user['hash'])) {
        fail(403, 'Your current password is not correct.');
    }
    check_password_strength($new);
    with_lock(function () use ($user, $new) {
        $users = load_users();
        foreach ($users as &$u) {
            if ($u['id'] === $user['id']) {
                $u['hash'] = password_hash($new, PASSWORD_DEFAULT);
            }
        }
        unset($u);
        save_users($users);
    });
    audit('changed own password', $user);
    json_out(['ok' => true]);
}

fail(404, 'Unknown action.');
