<?php
/**
 * Admin endpoint. Every action requires a signed-in user.
 *
 *   POST ?action=save              save the site content (checks for edit conflicts)
 *   GET  ?action=history           list saved versions
 *   POST ?action=restore           restore a saved version
 *   GET  ?action=media             list images and PDFs
 *   POST ?action=upload            upload an image or PDF (multipart)
 *   POST ?action=media-delete      delete an uploaded file
 *   GET  ?action=users             (admin) list users
 *   POST ?action=user-create       (admin)
 *   POST ?action=user-delete       (admin)
 *   POST ?action=user-password     (admin) set a new password for someone
 *   GET  ?action=audit             (admin) recent activity
 */
declare(strict_types=1);
define('BLD_API', true);
require __DIR__ . '/bootstrap.php';

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];

$adminActions = ['users', 'user-create', 'user-delete', 'user-password', 'audit'];
$user = require_user(in_array($action, $adminActions, true));

/* --------------------------------------------------------------------------
 * Content
 * ------------------------------------------------------------------------ */

function validate_content(array $content): void
{
    foreach (['site', 'home', 'about', 'competition', 'cta'] as $key) {
        if (!isset($content[$key]) || !is_array($content[$key])) {
            fail(422, "The content is missing the \"$key\" section.");
        }
    }
    foreach (['faqs', 'projects'] as $key) {
        if (!isset($content[$key]) || !is_array($content[$key])) {
            fail(422, "The content is missing the \"$key\" list.");
        }
    }
    $seen = [];
    foreach ($content['projects'] as $project) {
        $id = is_array($project) ? ($project['id'] ?? '') : '';
        if (!is_string($id) || !preg_match('/^[a-z0-9][a-z0-9-]{0,79}$/', $id)) {
            fail(422, 'Every project needs a web address made of lowercase letters, numbers and dashes.');
        }
        if (isset($seen[$id])) {
            fail(422, "Two projects share the web address \"$id\". Each one must be unique.");
        }
        $seen[$id] = true;
        if (!isset($project['meta']) || !is_array($project['meta']) || !isset($project['body']) || !is_string($project['body'])) {
            fail(422, "The project \"$id\" is incomplete.");
        }
    }
}

/**
 * Some hosts ignore .htaccess, so /projects/<id> would 404 for homes added in the
 * dashboard. Give each home a real folder holding a copy of the site's index.html.
 */
function sync_project_pages(array $content): void
{
    $index = web_root() . '/index.html';
    if (!is_file($index)) {
        return;
    }
    foreach ($content['projects'] as $project) {
        $dir = web_root() . '/projects/' . $project['id'];
        if (!is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }
        if (is_dir($dir) && !is_file($dir . '/index.html')) {
            @copy($index, $dir . '/index.html');
        }
    }
}

function backup_current(?array $user, string $reason): void
{
    if (!is_file(content_path())) {
        return;
    }
    $who = preg_replace('/[^a-z0-9]+/i', '-', $user['email'] ?? 'system');
    $name = gmdate('Ymd-His') . '__' . $who . '__' . $reason . '.json';
    @copy(content_path(), data_dir() . '/backups/' . $name);

    $files = glob(data_dir() . '/backups/*.json') ?: [];
    rsort($files);
    foreach (array_slice($files, BLD_MAX_BACKUPS) as $old) {
        @unlink($old);
    }
}

if ($action === 'save' && $method === 'POST') {
    $body = read_json_body();
    $content = $body['content'] ?? null;
    $base = (string) ($body['baseVersion'] ?? '');
    if (!is_array($content)) {
        fail(400, 'No content was sent.');
    }
    validate_content($content);

    $version = with_lock(function () use ($content, $base, $user) {
        if (content_version() !== $base) {
            fail(409, 'Someone else saved changes while you were editing. Reload the page to get their changes, then re-apply yours.');
        }
        backup_current($user, 'save');
        write_json_file(content_path(), $content);
        sync_project_pages($content);
        return content_version();
    });

    audit('saved content', $user);
    json_out(['version' => $version]);
}

if ($action === 'history' && $method === 'GET') {
    $files = glob(data_dir() . '/backups/*.json') ?: [];
    rsort($files);
    $items = [];
    foreach ($files as $file) {
        $parts = explode('__', basename($file, '.json'));
        $items[] = [
            'id'   => basename($file),
            'time' => $parts[0] ?? '',
            'by'   => $parts[1] ?? '',
            'note' => $parts[2] ?? '',
            'size' => filesize($file),
        ];
    }
    json_out(['items' => $items]);
}

if ($action === 'restore' && $method === 'POST') {
    $body = read_json_body();
    $id = basename((string) ($body['id'] ?? ''));
    $file = data_dir() . '/backups/' . $id;
    if (!preg_match('/^[A-Za-z0-9._-]+\.json$/', $id) || !is_file($file)) {
        fail(404, 'That saved version no longer exists.');
    }
    $content = json_decode((string) file_get_contents($file), true);
    if (!is_array($content)) {
        fail(422, 'That saved version is damaged and cannot be restored.');
    }
    $version = with_lock(function () use ($file, $user, $content) {
        backup_current($user, 'before-restore');
        write_atomic(content_path(), (string) file_get_contents($file));
        sync_project_pages($content);
        return content_version();
    });
    audit('restored ' . $id, $user);
    json_out(['version' => $version, 'content' => $content]);
}

/* --------------------------------------------------------------------------
 * Media
 * ------------------------------------------------------------------------ */

function uploads_dir(): string
{
    $dir = web_root() . '/uploads';
    if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
        fail(500, 'The server could not create the uploads folder.');
    }
    $htaccess = $dir . '/.htaccess';
    if (!file_exists($htaccess)) {
        // Uploaded files may be viewed, never executed.
        @file_put_contents(
            $htaccess,
            "Options -Indexes -ExecCGI\n"
            . "<FilesMatch \"\\.(php|phtml|phar|pl|py|cgi|sh)$\">\nRequire all denied\n</FilesMatch>\n"
            . "<IfModule mod_php.c>\nphp_flag engine off\n</IfModule>\n"
            . "<IfModule mod_php7.c>\nphp_flag engine off\n</IfModule>\n"
            . "<IfModule mod_php8.c>\nphp_flag engine off\n</IfModule>\n"
        );
    }
    return $dir;
}

function list_files(string $dir, string $urlPrefix, bool $builtin): array
{
    $out = [];
    if (!is_dir($dir)) {
        return $out;
    }
    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS));
    foreach ($iterator as $file) {
        if (!$file->isFile()) {
            continue;
        }
        $ext = strtolower($file->getExtension());
        if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif', 'pdf'], true)) {
            continue;
        }
        $relative = str_replace('\\', '/', substr($file->getPathname(), strlen($dir)));
        $out[] = [
            'path'     => $urlPrefix . $relative,
            'name'     => $file->getFilename(),
            'size'     => $file->getSize(),
            'kind'     => $ext === 'pdf' ? 'pdf' : 'image',
            'builtin'  => $builtin,
            'modified' => $file->getMTime(),
        ];
    }
    return $out;
}

/** Shrinks very large photos so pages stay fast. Silently skips if GD is unavailable. */
function shrink_image(string $path, string $mime): void
{
    if (!function_exists('imagecreatefromstring') || !function_exists('imagescale')) {
        return;
    }
    $info = @getimagesize($path);
    if (!$info || $info[0] <= 2400) {
        return;
    }
    $image = @imagecreatefromstring((string) file_get_contents($path));
    if (!$image) {
        return;
    }
    $scaled = imagescale($image, 2400);
    imagedestroy($image);
    if (!$scaled) {
        return;
    }
    imagealphablending($scaled, false);
    imagesavealpha($scaled, true);
    if ($mime === 'image/jpeg') {
        imagejpeg($scaled, $path, 85);
    } elseif ($mime === 'image/png') {
        imagepng($scaled, $path, 7);
    } elseif ($mime === 'image/webp' && function_exists('imagewebp')) {
        imagewebp($scaled, $path, 85);
    }
    imagedestroy($scaled);
}

if ($action === 'media' && $method === 'GET') {
    $files = array_merge(
        list_files(uploads_dir(), '/uploads', false),
        list_files(web_root() . '/images', '/images', true)
    );
    usort($files, fn($a, $b) => $b['modified'] <=> $a['modified']);
    json_out(['items' => $files]);
}

if ($action === 'upload' && $method === 'POST') {
    $file = $_FILES['file'] ?? null;
    if (!$file || $file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        $max = (int) ini_get('upload_max_filesize');
        fail(400, 'The upload failed. Files must be under ' . ($max ?: 15) . ' MB.');
    }
    if ($file['size'] > BLD_MAX_UPLOAD_BYTES) {
        fail(413, 'That file is larger than 15 MB.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $extensions = [
        'image/jpeg'      => 'jpg',
        'image/png'       => 'png',
        'image/webp'      => 'webp',
        'image/gif'       => 'gif',
        'application/pdf' => 'pdf',
    ];
    if (!isset($extensions[$mime])) {
        fail(415, 'Only JPG, PNG, WebP, GIF and PDF files can be uploaded.');
    }

    $base = pathinfo((string) $file['name'], PATHINFO_FILENAME);
    $base = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($base)), '-');
    $name = ($base !== '' ? substr($base, 0, 50) : 'file') . '-' . bin2hex(random_bytes(3)) . '.' . $extensions[$mime];
    $target = uploads_dir() . '/' . $name;

    if (!move_uploaded_file($file['tmp_name'], $target)) {
        fail(500, 'The server could not store the upload.');
    }
    @chmod($target, 0644);
    if (strpos($mime, 'image/') === 0 && $mime !== 'image/gif') {
        shrink_image($target, $mime);
    }

    audit('uploaded ' . $name, $user);
    json_out(['path' => '/uploads/' . $name, 'name' => $name, 'size' => filesize($target)]);
}

if ($action === 'media-delete' && $method === 'POST') {
    $body = read_json_body();
    $path = (string) ($body['path'] ?? '');
    if (strpos($path, '/uploads/') !== 0) {
        fail(403, 'Only files you have uploaded can be deleted.');
    }
    $name = basename($path);
    if (!preg_match('/^[a-z0-9][a-z0-9._-]*$/', $name) || $name === '.htaccess') {
        fail(400, 'Invalid file name.');
    }
    $file = uploads_dir() . '/' . $name;
    if (!is_file($file)) {
        fail(404, 'That file no longer exists.');
    }
    unlink($file);
    audit('deleted upload ' . $name, $user);
    json_out(['ok' => true]);
}

/* --------------------------------------------------------------------------
 * Users (administrators only)
 * ------------------------------------------------------------------------ */

if ($action === 'users' && $method === 'GET') {
    json_out(['items' => array_map('public_user', load_users())]);
}

if ($action === 'user-create' && $method === 'POST') {
    $body = read_json_body();
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $name = trim((string) ($body['name'] ?? ''));
    $role = ($body['role'] ?? 'editor') === 'admin' ? 'admin' : 'editor';
    $password = (string) ($body['password'] ?? '');
    if (!valid_email($email) || $name === '') {
        fail(422, 'Enter a name and a valid email address.');
    }
    check_password_strength($password);

    $created = with_lock(function () use ($email, $name, $role, $password) {
        $users = load_users();
        foreach ($users as $u) {
            if ($u['email'] === $email) {
                fail(409, 'A user with that email already exists.');
            }
        }
        $new = [
            'id'      => bin2hex(random_bytes(8)),
            'email'   => $email,
            'name'    => mb_substr($name, 0, 80),
            'role'    => $role,
            'hash'    => password_hash($password, PASSWORD_DEFAULT),
            'created' => gmdate('c'),
        ];
        $users[] = $new;
        save_users($users);
        return $new;
    });
    audit('created user ' . $email . ' (' . $role . ')', $user);
    json_out(['user' => public_user($created)]);
}

if ($action === 'user-delete' && $method === 'POST') {
    $body = read_json_body();
    $id = (string) ($body['id'] ?? '');
    if ($id === $user['id']) {
        fail(422, 'You cannot delete your own account.');
    }
    with_lock(function () use ($id) {
        $users = load_users();
        $target = null;
        foreach ($users as $u) {
            if ($u['id'] === $id) {
                $target = $u;
            }
        }
        if (!$target) {
            fail(404, 'That user no longer exists.');
        }
        $admins = array_filter($users, fn($u) => $u['role'] === 'admin');
        if ($target['role'] === 'admin' && count($admins) <= 1) {
            fail(422, 'There must always be at least one administrator.');
        }
        save_users(array_filter($users, fn($u) => $u['id'] !== $id));
    });
    audit('deleted user ' . $id, $user);
    json_out(['ok' => true]);
}

if ($action === 'user-password' && $method === 'POST') {
    $body = read_json_body();
    $id = (string) ($body['id'] ?? '');
    $password = (string) ($body['password'] ?? '');
    check_password_strength($password);
    $found = with_lock(function () use ($id, $password) {
        $users = load_users();
        $found = false;
        foreach ($users as &$u) {
            if ($u['id'] === $id) {
                $u['hash'] = password_hash($password, PASSWORD_DEFAULT);
                $found = true;
            }
        }
        unset($u);
        save_users($users);
        return $found;
    });
    if (!$found) {
        fail(404, 'That user no longer exists.');
    }
    audit('reset password for ' . $id, $user);
    json_out(['ok' => true]);
}

if ($action === 'audit' && $method === 'GET') {
    $path = data_dir() . '/audit.log';
    $lines = is_file($path) ? array_slice(file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES), -100) : [];
    $items = [];
    foreach (array_reverse($lines) as $line) {
        $p = explode("\t", $line);
        $items[] = ['time' => $p[0] ?? '', 'user' => $p[1] ?? '', 'action' => $p[2] ?? ''];
    }
    json_out(['items' => $items]);
}

fail(404, 'Unknown action.');
