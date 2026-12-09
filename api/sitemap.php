<?php
/**
 * Sitemap generated from the live content, so homes added or hidden in the
 * dashboard appear or disappear automatically. Linked from robots.txt.
 *
 * The page list that never changes (about, contact, ...) comes from
 * sitemap-routes.json, which the site build writes next to this file.
 */
declare(strict_types=1);
define('BLD_API', true);
require __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET' && $_SERVER['REQUEST_METHOD'] !== 'HEAD') {
    fail(405, 'Method not allowed.');
}

$routes = read_json_file(__DIR__ . '/sitemap-routes.json', ['pages' => [''], 'projects' => []]);
$pages = is_array($routes['pages'] ?? null) ? $routes['pages'] : [''];
$projects = is_array($routes['projects'] ?? null) ? $routes['projects'] : [];

// Homes saved in the dashboard replace the built-in list.
$saved = is_file(content_path()) ? json_decode((string) file_get_contents(content_path()), true) : null;
if (is_array($saved) && isset($saved['projects']) && is_array($saved['projects'])) {
    $projects = [];
    foreach ($saved['projects'] as $project) {
        if (!empty($project['visible']) && preg_match('/^[a-z0-9][a-z0-9-]{0,79}$/', (string) ($project['id'] ?? ''))) {
            $projects[] = $project['id'];
        }
    }
}

$scheme = is_https() ? 'https' : 'http';
$host = preg_replace('/[^a-z0-9.:-]/i', '', (string) ($_SERVER['HTTP_HOST'] ?? ''));
$base = $scheme . '://' . $host;
$lastmod = gmdate('Y-m-d', is_file(content_path()) ? (int) filemtime(content_path()) : time());

$paths = $pages;
foreach ($projects as $id) {
    $paths[] = 'projects/' . $id;
}

header('Content-Type: application/xml; charset=utf-8');
header('Cache-Control: public, max-age=3600');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach ($paths as $path) {
    echo '  <url><loc>' . htmlspecialchars($base . '/' . $path . ($path === '' ? '' : '/'), ENT_XML1) . '</loc><lastmod>' . $lastmod . '</lastmod></url>' . "\n";
}
echo '</urlset>' . "\n";
