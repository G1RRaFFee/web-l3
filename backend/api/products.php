<?php

declare(strict_types=1);

require_once __DIR__ . '/../config.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function respond(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function mapProduct(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'slug' => $row['slug'],
        'name' => $row['name'],
        'image' => $row['image'],
        'thumbnail' => $row['thumbnail'],
        'shortDescription' => $row['short_description'],
        'detailedDescription' => $row['detailed_description'],
        'status' => $row['status'],
        'createdAt' => $row['created_at'] ?? null,
        'updatedAt' => $row['updated_at'] ?? null,
    ];
}

function getPayload(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }

    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

try {
    $pdo = getPdo();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $id = isset($_GET['id']) ? (int) $_GET['id'] : null;
    $slug = isset($_GET['slug']) ? trim((string) $_GET['slug']) : null;

    if ($method === 'GET') {
        if ($id || $slug) {
            if ($id) {
                $statement = $pdo->prepare('SELECT * FROM products WHERE id = ?');
                $statement->execute([$id]);
            } else {
                $statement = $pdo->prepare('SELECT * FROM products WHERE slug = ?');
                $statement->execute([$slug]);
            }

            $row = $statement->fetch();
            if (!$row) {
                respond(['message' => 'Проект не найден'], 404);
            }

            $productId = (int) $row['id'];

            $characteristicsStatement = $pdo->prepare(
                'SELECT characteristic FROM product_characteristics WHERE product_id = ? ORDER BY sort_order ASC, id ASC'
            );
            $characteristicsStatement->execute([$productId]);
            $characteristics = array_column($characteristicsStatement->fetchAll(), 'characteristic');

            $sectionsStatement = $pdo->prepare(
                'SELECT title, text FROM product_sections WHERE product_id = ? ORDER BY sort_order ASC, id ASC'
            );
            $sectionsStatement->execute([$productId]);
            $sections = $sectionsStatement->fetchAll();

            $product = mapProduct($row);
            $product['characteristics'] = $characteristics;
            $product['sections'] = $sections;

            respond($product);
        }

        $status = isset($_GET['status']) ? trim((string) $_GET['status']) : '';
        $query = isset($_GET['q']) ? trim((string) $_GET['q']) : '';

        $conditions = [];
        $params = [];

        if ($status !== '' && in_array($status, ['active', 'draft', 'archived'], true)) {
            $conditions[] = 'status = :status';
            $params[':status'] = $status;
        }

        if ($query !== '') {
            $conditions[] = '(LOWER(name) LIKE LOWER(:search) OR LOWER(short_description) LIKE LOWER(:search))';
            $params[':search'] = '%' . $query . '%';
        }

        $whereSql = $conditions ? ('WHERE ' . implode(' AND ', $conditions)) : '';
        $sql = "SELECT * FROM products $whereSql ORDER BY created_at DESC, id DESC";
        $statement = $pdo->prepare($sql);
        $statement->execute($params);
        $rows = $statement->fetchAll();
        $result = array_map('mapProduct', $rows);
        respond($result);
    }

    if ($method === 'POST') {
        $payload = getPayload();

        $slug = trim((string) ($payload['slug'] ?? ''));
        $name = trim((string) ($payload['name'] ?? ''));
        $image = trim((string) ($payload['image'] ?? ''));
        $thumbnail = trim((string) ($payload['thumbnail'] ?? ''));
        $shortDescription = trim((string) ($payload['shortDescription'] ?? $payload['short_description'] ?? ''));
        $detailedDescription = trim((string) ($payload['detailedDescription'] ?? $payload['detailed_description'] ?? ''));
        $status = (string) ($payload['status'] ?? 'active');

        if ($slug === '' || $name === '') {
            respond(['message' => 'Поля slug и name обязательны'], 422);
        }

        if (!in_array($status, ['active', 'draft', 'archived'], true)) {
            $status = 'active';
        }

        $statement = $pdo->prepare(
            'INSERT INTO products (slug, name, image, thumbnail, short_description, detailed_description, status)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $statement->execute([
            $slug,
            $name,
            $image,
            $thumbnail,
            $shortDescription,
            $detailedDescription,
            $status,
        ]);

        $id = (int) $pdo->lastInsertId();
        $row = $pdo->query('SELECT * FROM products WHERE id = ' . $id)->fetch();
        respond(mapProduct($row), 201);
    }

    if ($method === 'PUT') {
        if (!$id) {
            respond(['message' => 'Не указан id'], 400);
        }

        $payload = getPayload();

        $slug = trim((string) ($payload['slug'] ?? ''));
        $name = trim((string) ($payload['name'] ?? ''));
        $image = trim((string) ($payload['image'] ?? ''));
        $thumbnail = trim((string) ($payload['thumbnail'] ?? ''));
        $shortDescription = trim((string) ($payload['shortDescription'] ?? $payload['short_description'] ?? ''));
        $detailedDescription = trim((string) ($payload['detailedDescription'] ?? $payload['detailed_description'] ?? ''));
        $status = (string) ($payload['status'] ?? 'active');

        if ($slug === '' || $name === '') {
            respond(['message' => 'Поля slug и name обязательны'], 422);
        }

        if (!in_array($status, ['active', 'draft', 'archived'], true)) {
            $status = 'active';
        }

        $statement = $pdo->prepare(
            'UPDATE products
             SET slug = ?, name = ?, image = ?, thumbnail = ?, short_description = ?, detailed_description = ?, status = ?
             WHERE id = ?'
        );
        $statement->execute([
            $slug,
            $name,
            $image,
            $thumbnail,
            $shortDescription,
            $detailedDescription,
            $status,
            $id,
        ]);

        $row = $pdo->query('SELECT * FROM products WHERE id = ' . $id)->fetch();
        if (!$row) {
            respond(['message' => 'Проект не найден'], 404);
        }

        respond(mapProduct($row));
    }

    if ($method === 'DELETE') {
        if (!$id) {
            respond(['message' => 'Не указан id'], 400);
        }

        $statement = $pdo->prepare('DELETE FROM products WHERE id = ?');
        $statement->execute([$id]);

        respond(['message' => 'Проект удален']);
    }

    respond(['message' => 'Метод не поддерживается'], 405);
} catch (Throwable $exception) {
    respond([
        'message' => 'Server error',
        'error' => $exception->getMessage(),
    ], 500);
}
