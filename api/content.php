<?php
/**
 * Public, read-only endpoint the website uses to load its content.
 * Returns {"version": "...", "content": {...}} or {"version": "", "content": null}
 * when nothing has been saved yet (the site then uses its built-in defaults).
 */
declare(strict_types=1);
define('BLD_API', true);
require __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    fail(405, 'Method not allowed.');
}

$path = content_path();
$content = is_file($path) ? json_decode((string) file_get_contents($path), true) : null;

json_out([
    'version' => $content === null ? '' : content_version(),
    'content' => $content,
]);
