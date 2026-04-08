<?php

declare(strict_types=1);

require_once __DIR__ . '/../config.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

try {
    $pdo = getPdo();

    $query = isset($_GET['q']) ? trim((string) $_GET['q']) : '';

    $sql = "
        SELECT
            p.id,
            p.slug,
            p.name,
            p.image,
            p.thumbnail,
            p.short_description,
            p.detailed_description
        FROM products p
        WHERE
            p.status = 'active'
            AND (
                :query = ''
                OR LOWER(p.name) LIKE LOWER(:search)
                OR LOWER(p.short_description) LIKE LOWER(:search)
            )
        ORDER BY p.name ASC
    ";

    $statement = $pdo->prepare($sql);
    $statement->execute([
        ':query' => $query,
        ':search' => '%' . $query . '%',
    ]);

    $products = $statement->fetchAll();

    if (!$products) {
        echo json_encode([], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $productIds = array_column($products, 'id');

    $placeholders = implode(',', array_fill(0, count($productIds), '?'));

    $characteristicsSql = "
        SELECT
            product_id,
            characteristic
        FROM product_characteristics
        WHERE product_id IN ($placeholders)
        ORDER BY sort_order ASC, id ASC
    ";

    $characteristicsStatement = $pdo->prepare($characteristicsSql);
    $characteristicsStatement->execute($productIds);
    $characteristicsRows = $characteristicsStatement->fetchAll();

    $sectionsSql = "
        SELECT
            product_id,
            title,
            text
        FROM product_sections
        WHERE product_id IN ($placeholders)
        ORDER BY sort_order ASC, id ASC
    ";

    $sectionsStatement = $pdo->prepare($sectionsSql);
    $sectionsStatement->execute($productIds);
    $sectionsRows = $sectionsStatement->fetchAll();

    $characteristicsMap = [];
    foreach ($characteristicsRows as $row) {
        $productId = (int) $row['product_id'];
        if (!isset($characteristicsMap[$productId])) {
            $characteristicsMap[$productId] = [];
        }

        $characteristicsMap[$productId][] = $row['characteristic'];
    }

    $sectionsMap = [];
    foreach ($sectionsRows as $row) {
        $productId = (int) $row['product_id'];
        if (!isset($sectionsMap[$productId])) {
            $sectionsMap[$productId] = [];
        }

        $sectionsMap[$productId][] = [
            'title' => $row['title'],
            'text' => $row['text'],
        ];
    }

    $result = array_map(static function (array $product) use ($characteristicsMap, $sectionsMap): array {
        $productId = (int) $product['id'];

        return [
            'slug' => $product['slug'],
            'name' => $product['name'],
            'image' => $product['image'],
            'thumbnail' => $product['thumbnail'],
            'shortDescription' => $product['short_description'],
            'characteristics' => $characteristicsMap[$productId] ?? [],
            'detailedDescription' => $product['detailed_description'],
            'sections' => $sectionsMap[$productId] ?? [],
        ];
    }, $products);

    echo json_encode($result, JSON_UNESCAPED_UNICODE);
} catch (Throwable $exception) {
    http_response_code(500);

    echo json_encode([
        'message' => 'Server error',
        'error' => $exception->getMessage(),
    ], JSON_UNESCAPED_UNICODE);
}
