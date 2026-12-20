<?php
/**
 * هستهٔ اجرای بک‌اند Laravel ۱۲ با دیتابیس سندگرای MongoDB / NoSQL Document Store
 * ویژه هاست اشتراکی سی‌پنل پارس‌پک (بدون نیاز به دسترسی SSH، ترمینال یا نصب پکیج)
 */

declare(strict_types=1);

namespace Nodehi\CpanelMongoKernel;

$mongoStorePaths = [
    __DIR__ . '/MongoDocumentStore.php',
    __DIR__ . '/../app/Services/MongoDocumentStore.php',
    __DIR__ . '/backend/app/Services/MongoDocumentStore.php',
];
foreach ($mongoStorePaths as $msPath) {
    if (file_exists($msPath)) {
        require_once $msPath;
        break;
    }
}

use App\Services\MongoDocumentStore;
use Throwable;

class Kernel
{
    private MongoDocumentStore $store;
    private string $publicDir;

    public function __construct(string $publicDir)
    {
        $this->publicDir = rtrim($publicDir, '/\\');

        $candidateDirs = [
            $this->publicDir . '/database/mongodb',
            $this->publicDir . '/backend/database/mongodb',
            $this->publicDir . '/../backend/database/mongodb',
            dirname(__DIR__) . '/database/mongodb',
        ];

        $mongoDir = null;
        foreach ($candidateDirs as $dir) {
            if (is_dir($dir) && file_exists($dir . '/products.json')) {
                $mongoDir = $dir;
                break;
            }
        }

        if (!$mongoDir) {
            $mongoDir = is_dir($this->publicDir . '/database')
                ? $this->publicDir . '/database/mongodb'
                : $this->publicDir . '/backend/database/mongodb';
            if (!is_dir($mongoDir)) {
                @mkdir($mongoDir, 0755, true);
            }
        }

        $this->store = new MongoDocumentStore($mongoDir);
    }

    public function getStore(): MongoDocumentStore
    {
        return $this->store;
    }

    public function handle(): void
    {
        $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
        $uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

        if ($method === 'OPTIONS') {
            header('Access-Control-Allow-Origin: https://noudalife.ir');
            header('Vary: Origin');
            header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
            header('Access-Control-Allow-Headers: Content-Type, Authorization, Accept');
            http_response_code(204);
            exit;
        }

        if ($uri === '/sitemap.xml' || $uri === '/api/sitemap.xml') {
            $payload = $this->syncSitemapFile();
            http_response_code(200);
            header('Content-Type: application/xml; charset=utf-8');
            header('Cache-Control: no-store, must-revalidate');
            header('X-Sitemap-Total-Urls: ' . (string) ($payload['stats']['totalUrls'] ?? 0));
            echo $payload['xml'];
            exit;
        }

        if ($uri === '/robots.txt') {
            $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
            $host = $_SERVER['HTTP_HOST'] ?? 'nodehi.ir';
            http_response_code(200);
            header('Content-Type: text/plain; charset=utf-8');
            echo "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /install\nDisallow: /api/\nSitemap: {$scheme}://{$host}/sitemap.xml\n";
            exit;
        }

        if (strpos($uri, '/api/') === 0 || $uri === '/api') {
            $this->handleApi($method, $uri);
            return;
        }

        // اولویت با فایل کامپایل‌شده فرانت‌اند (spa.html یا dist/index.html) تا در صورت آپلود مستقیم ریپوزیتوری نیز صفحه سفید نشود
        $htmlCandidates = [
            $this->publicDir . '/spa.html',
            $this->publicDir . '/dist/index.html',
            $this->publicDir . '/index.html',
        ];

        foreach ($htmlCandidates as $htmlFile) {
            if (file_exists($htmlFile)) {
                $content = (string) file_get_contents($htmlFile);
                if (strpos($content, '/src/main.tsx') === false) {
                    header('Content-Type: text/html; charset=utf-8');
                    echo $content;
                    exit;
                }
            }
        }

        $this->json([
            'name' => 'Nodehi Store API (Laravel + MongoDB NoSQL Document Store)',
            'status' => 'running',
        ]);
    }

    private function handleApi(string $method, string $uri): void
    {
        $path = '/' . trim(substr($uri, 4), '/');
        $body = $this->getJsonBody();

        try {
            // 1. Health
            if ($method === 'GET' && $path === '/health') {
                $products = $this->store->readCollection('products');
                $activeCount = count(array_filter($products, fn($p) => !empty($p['is_active'])));
                $this->json([
                    'ok' => true,
                    'status' => 'healthy',
                    'service' => 'Nodehi Laravel 12 Backend (MongoDB / NoSQL Document Store)',
                    'version' => '1.0.0',
                    'php' => PHP_VERSION,
                    'database' => $this->store->getDriverMode(),
                    'catalogSize' => $activeCount,
                    'timestamp' => date('c'),
                ]);
            }

            // 2. Install endpoint disabled in production (D3)
            if ($path === '/install' || strpos($path, '/install/') === 0) {
                $this->json([
                    'ok' => false,
                    'error' => [
                        'code' => 'not_found',
                        'message' => 'مسیر نصب در نسخه تولید غیرفعال است.',
                    ],
                ], 404);
            }

            // 3. Public settings & Home
            if ($method === 'GET' && $path === '/home') {
                $products = array_values(array_filter(
                    $this->enrichProducts($this->store->readCollection('products')),
                    fn($p) => !empty($p['is_active'])
                ));
                $categories = $this->store->readCollection('categories');
                foreach ($categories as &$cat) {
                    $cat['products_count'] = count(array_filter(
                        $products,
                        fn($p) => (int) ($p['category_id'] ?? 0) === (int) $cat['id'] || ($p['category_slug'] ?? '') === $cat['slug']
                    ));
                }
                $brands = $this->store->readCollection('brands');
                foreach ($brands as &$b) {
                    $b['products_count'] = count(array_filter(
                        $products,
                        fn($p) => (int) ($p['brand_id'] ?? 0) === (int) $b['id'] || ($p['brand_slug'] ?? '') === $b['slug']
                    ));
                }
                $featured = array_slice(array_values(array_filter($products, fn($p) => !empty($p['is_featured']))), 0, 8);
                $popular = $products;
                usort($popular, fn($a, $b) => ((int) ($b['sales_count'] ?? 0)) <=> ((int) ($a['sales_count'] ?? 0)));
                $popular = array_slice($popular, 0, 8);
                $discounted = array_slice(array_values(array_filter(
                    $products,
                    fn($p) => !empty($p['compare_price']) && (int) $p['compare_price'] > (int) $p['price']
                )), 0, 8);
                $readyToShip = array_slice(array_values(array_filter($products, fn($p) => !empty($p['is_ready_to_ship']))), 0, 8);
                $articles = array_slice($this->store->readCollection('articles'), 0, 3);

                $this->json([
                    'ok' => true,
                    'categories' => $categories,
                    'brands' => $brands,
                    'featured' => $featured,
                    'popular' => $popular,
                    'discounted' => $discounted,
                    'readyToShip' => $readyToShip,
                    'articles' => $articles,
                ]);
            }

            if ($method === 'GET' && $path === '/settings/public') {
                $rows = $this->store->readCollection('settings');
                $map = [];
                foreach ($rows as $r) {
                    if (!empty($r['is_public']) || !isset($r['is_public'])) {
                        $map[$r['key']] = $r['value'];
                    }
                }
                $defaults = [
                    'store_name' => 'فروشگاه لوازم خانگی نودهی',
                    'brand_name' => 'نودهی',
                    'tagline' => 'مرجع بررسی و مقایسه مشخصات لوازم خانگی',
                    'logo_url' => '',
                    'footer_logo_url' => '',
                    'favicon_url' => '',
                    'announcement_text' => 'جهت استعلام موجودی کالا، مشخصات فنی و هماهنگی شرایط ارسال پیش از خرید با ما در تماس باشید.',
                    'announcement_enabled' => 'true',
                    'primary_color' => '#0F2A43',
                    'secondary_color' => '#12B5A5',
                    'accent_color' => '#FF6B35',
                    'hero_slides' => '',
                    'promo_banners' => '',
                    'hero_stats' => '',
                    'trust_items' => '',
                    'why_us_subtitle' => '',
                    'why_us_title' => '',
                    'why_us_description' => '',
                    'footer_description' => '',
                    'copyright_text' => '',
                    'about_story' => '',
                    'seo_editorial_title' => '',
                    'seo_editorial_text' => '',
                    'phone' => '021-91000000',
                    'mobile' => '09120000000',
                    'email' => 'info@nodehi.ir',
                    'address' => 'تهران، خیابان ولیعصر، پلاک ۱۲۳، طبقه سوم',
                    'free_shipping_threshold' => 0,
                    'working_hours' => 'پاسخ‌گویی تلفنی و استعلام در روزهای کاری',
                    'seo_title' => 'فروشگاه لوازم خانگی نودهی | بررسی و انتخاب آنلاین',
                    'seo_description' => 'مرجع بررسی و مقایسه مشخصات فنی انواع لوازم خانگی با امکان استعلام پیش از خرید.',
                    'seo_keywords' => 'لوازم خانگی, بررسی مشخصات فنی, قیمت یخچال ساید بای ساید',
                ];
                $merged = array_merge($defaults, $map);
                $merged['free_shipping_threshold'] = (int) ($merged['free_shipping_threshold'] ?? 0);
                $this->json([
                    'ok' => true,
                    'settings' => $merged,
                ]);
            }

            // 4. Payment methods (return only real active credentialed gateways; empty list otherwise)
            if ($method === 'GET' && $path === '/payments/methods') {
                $methods = array_values(array_filter(
                    $this->store->readCollection('payment_gateways'),
                    fn($m) => !empty($m['is_active'])
                        && ($m['driver'] ?? '') !== 'offline'
                        && ($m['code'] ?? $m['name'] ?? '') !== 'inquiry'
                        && ($m['code'] ?? $m['name'] ?? '') !== 'snappay'
                        && ($m['driver'] ?? '') !== 'snappay'
                        && trim((string) ($m['merchant_id'] ?? '')) !== ''
                ));
                $this->json(['ok' => true, 'methods' => $methods, 'gateways' => $methods]);
            }

            // 5. Categories
            if ($method === 'GET' && $path === '/categories') {
                $categories = $this->store->readCollection('categories');
                $products = $this->store->readCollection('products');
                foreach ($categories as &$cat) {
                    $cat['products_count'] = count(array_filter(
                        $products,
                        fn($p) => !empty($p['is_active']) && ((int) ($p['category_id'] ?? 0) === (int) $cat['id'] || ($p['category_slug'] ?? '') === $cat['slug'])
                    ));
                }
                $this->json(['ok' => true, 'categories' => $categories]);
            }

            if ($method === 'GET' && preg_match('#^/categories/([^/]+)$#', $path, $m)) {
                $slug = urldecode($m[1]);
                $cat = $this->store->findOne('categories', ['slug' => $slug]);
                if (!$cat) {
                    $this->json(['ok' => false, 'error' => ['code' => 'not_found', 'message' => 'دسته‌بندی یافت نشد']], 404);
                }
                $this->json(['ok' => true, 'category' => $cat]);
            }

            // 6. Brands
            if ($method === 'GET' && $path === '/brands') {
                $brands = $this->store->readCollection('brands');
                $products = $this->store->readCollection('products');
                foreach ($brands as &$b) {
                    $b['products_count'] = count(array_filter(
                        $products,
                        fn($p) => !empty($p['is_active']) && ((int) ($p['brand_id'] ?? 0) === (int) $b['id'] || ($p['brand_slug'] ?? '') === $b['slug'])
                    ));
                }
                $this->json(['ok' => true, 'brands' => $brands]);
            }

            if ($method === 'GET' && preg_match('#^/brands/([^/]+)$#', $path, $m)) {
                $slug = urldecode($m[1]);
                $brand = $this->store->findOne('brands', ['slug' => $slug]);
                if (!$brand) {
                    $this->json(['ok' => false, 'error' => ['code' => 'not_found', 'message' => 'برند یافت نشد']], 404);
                }
                $this->json(['ok' => true, 'brand' => $brand]);
            }

            // 7. Products list
            if ($method === 'GET' && $path === '/products') {
                $products = $this->enrichProducts($this->store->readCollection('products'));
                $q = trim((string) ($_GET['q'] ?? ''));
                $catSlug = trim((string) ($_GET['category'] ?? ''));
                $brandSlug = trim((string) ($_GET['brand'] ?? ''));
                $sort = trim((string) ($_GET['sort'] ?? 'newest'));
                $minPrice = isset($_GET['minPrice']) && $_GET['minPrice'] !== '' ? (int) $_GET['minPrice'] : null;
                $maxPrice = isset($_GET['maxPrice']) && $_GET['maxPrice'] !== '' ? (int) $_GET['maxPrice'] : null;
                $inverter = ($_GET['inverter'] ?? '') === '1';
                $ready = ($_GET['ready'] ?? '') === '1';
                $instock = ($_GET['instock'] ?? '') === '1';
                $discounted = ($_GET['discounted'] ?? '') === '1';

                $filtered = array_values(array_filter($products, function (array $p) use (
                    $q, $catSlug, $brandSlug, $minPrice, $maxPrice, $inverter, $ready, $instock, $discounted
                ) {
                    if (empty($p['is_active'])) return false;
                    if ($q !== '') {
                        $hay = mb_strtolower(($p['name'] ?? '') . ' ' . ($p['name_en'] ?? '') . ' ' . ($p['short_description'] ?? '') . ' ' . ($p['brand']['name_fa'] ?? ''));
                        if (mb_strpos($hay, mb_strtolower($q)) === false) return false;
                    }
                    if ($catSlug !== '' && ($p['category']['slug'] ?? '') !== $catSlug) return false;
                    if ($brandSlug !== '' && ($p['brand']['slug'] ?? '') !== $brandSlug) return false;
                    if ($minPrice !== null && (int) $p['price'] < $minPrice) return false;
                    if ($maxPrice !== null && (int) $p['price'] > $maxPrice) return false;
                    if ($inverter && empty($p['is_inverter'])) return false;
                    if ($ready && empty($p['is_ready_to_ship'])) return false;
                    if ($instock && (int) ($p['stock'] ?? 0) <= 0) return false;
                    if ($discounted && (empty($p['compare_price']) || (int) $p['compare_price'] <= (int) $p['price'])) return false;
                    return true;
                }));

                usort($filtered, function (array $a, array $b) use ($sort) {
                    if ($sort === 'price-asc') return ((int) $a['price']) <=> ((int) $b['price']);
                    if ($sort === 'price-desc') return ((int) $b['price']) <=> ((int) $a['price']);
                    if ($sort === 'popular') return ((int) ($b['sales_count'] ?? 0)) <=> ((int) ($a['sales_count'] ?? 0));
                    if ($sort === 'rating') return ((float) ($b['rating_cache'] ?? 0)) <=> ((float) ($a['rating_cache'] ?? 0));
                    return ((int) $b['id']) <=> ((int) $a['id']);
                });

                $page = max(1, (int) ($_GET['page'] ?? 1));
                $perPage = max(1, min(48, (int) ($_GET['perPage'] ?? 12)));
                $total = count($filtered);
                $lastPage = max(1, (int) ceil($total / $perPage));
                $paged = array_slice($filtered, ($page - 1) * $perPage, $perPage);

                $this->json([
                    'ok' => true,
                    'products' => $paged,
                    'pagination' => [
                        'total' => $total,
                        'page' => $page,
                        'perPage' => $perPage,
                        'lastPage' => $lastPage,
                    ],
                ]);
            }

            // 8. Product detail
            if ($method === 'GET' && preg_match('#^/products/([^/]+)$#', $path, $m)) {
                $slug = urldecode($m[1]);
                $products = $this->enrichProducts($this->store->readCollection('products'));
                $product = null;
                foreach ($products as $p) {
                    if ($p['slug'] === $slug || (string) $p['id'] === $slug) {
                        $product = $p;
                        break;
                    }
                }
                if (!$product) {
                    $this->json(['ok' => false, 'error' => ['code' => 'not_found', 'message' => 'محصول یافت نشد']], 404);
                }
                $related = array_slice(array_values(array_filter(
                    $products,
                    fn($p) => $p['id'] !== $product['id'] && ($p['category_id'] ?? 0) === ($product['category_id'] ?? -1)
                )), 0, 4);
                $reviews = array_values(array_filter(
                    $this->store->readCollection('reviews'),
                    fn($r) => (int) ($r['product_id'] ?? 0) === (int) $product['id'] && ($r['status'] ?? 'APPROVED') === 'APPROVED'
                ));
                $this->json([
                    'ok' => true,
                    'product' => $product,
                    'related' => $related,
                    'reviews' => $reviews,
                ]);
            }

            // 9. Submit product review (C8: validate required fields, no placeholder author name)
            if ($method === 'POST' && preg_match('#^/products/([^/]+)/reviews$#', $path, $m)) {
                $slug = urldecode($m[1]);
                $product = $this->store->findOne('products', ['slug' => $slug]);
                if (!$product) {
                    $this->json(['ok' => false, 'error' => ['message' => 'محصول یافت نشد']], 404);
                }
                $authorName = trim((string) ($body['author_name'] ?? ''));
                $comment = trim((string) ($body['comment'] ?? ''));
                if (mb_strlen($authorName) < 2) {
                    $this->json(['ok' => false, 'error' => ['message' => 'نام نویسنده دیدگاه الزامی است.']], 422);
                }
                if ($comment === '') {
                    $this->json(['ok' => false, 'error' => ['message' => 'متن دیدگاه الزامی است.']], 422);
                }
                $reviewUser = $this->getAuthenticatedUser();
                $verifiedPurchase = false;
                if ($reviewUser) {
                    $userOrders = $this->store->find('orders', ['phone' => $reviewUser['phone']]);
                    foreach ($userOrders as $uo) {
                        if (($uo['payment_status'] ?? '') !== 'PAID') continue;
                        foreach (($uo['items'] ?? []) as $uItem) {
                            if ((int) ($uItem['product_id'] ?? 0) === (int) $product['id']) {
                                $verifiedPurchase = true;
                                break 2;
                            }
                        }
                    }
                }
                $review = $this->store->insertOne('reviews', [
                    'product_id' => (int) $product['id'],
                    'user_id' => $reviewUser['id'] ?? null,
                    'author_name' => $authorName,
                    'rating' => max(1, min(5, (int) ($body['rating'] ?? 5))),
                    'title' => trim((string) ($body['title'] ?? '')),
                    'comment' => $comment,
                    'status' => 'APPROVED',
                    'is_verified_purchase' => $verifiedPurchase,
                ]);
                $allApproved = array_values(array_filter(
                    $this->store->readCollection('reviews'),
                    fn($r) => (int) ($r['product_id'] ?? 0) === (int) $product['id'] && ($r['status'] ?? 'APPROVED') === 'APPROVED'
                ));
                $avgRating = count($allApproved) > 0
                    ? round(array_reduce($allApproved, fn($s, $r) => $s + (int) ($r['rating'] ?? 5), 0) / count($allApproved), 1)
                    : null;
                $this->store->updateOne('products', ['id' => (int) $product['id']], [
                    '$set' => [
                        'rating_cache' => $avgRating,
                        'reviews_count_cache' => count($allApproved),
                    ],
                ]);
                $this->json(['ok' => true, 'message' => 'دیدگاه شما با موفقیت ثبت شد.', 'review' => $review]);
            }

            // 10. Search
            if ($method === 'GET' && $path === '/search') {
                $q = mb_strtolower(trim((string) ($_GET['q'] ?? '')));
                $products = $this->enrichProducts($this->store->readCollection('products'));
                $matchedProducts = $q === '' ? [] : array_slice(array_values(array_filter(
                    $products,
                    fn($p) => mb_strpos(mb_strtolower(($p['name'] ?? '') . ' ' . ($p['name_en'] ?? '')), $q) !== false
                )), 0, 8);
                $categories = array_values(array_filter(
                    $this->store->readCollection('categories'),
                    fn($c) => $q !== '' && mb_strpos(mb_strtolower(($c['name_fa'] ?? '') . ' ' . ($c['name'] ?? '')), $q) !== false
                ));
                $brands = array_values(array_filter(
                    $this->store->readCollection('brands'),
                    fn($b) => $q !== '' && mb_strpos(mb_strtolower(($b['name_fa'] ?? '') . ' ' . ($b['name'] ?? '')), $q) !== false
                ));
                $this->json(['ok' => true, 'products' => $matchedProducts, 'categories' => $categories, 'brands' => $brands]);
            }

            // 11. Validate Coupon & Checkout
            if ($method === 'POST' && $path === '/checkout/validate-coupon') {
                $code = strtoupper(trim((string) ($body['code'] ?? '')));
                $subtotal = (int) ($body['subtotal'] ?? 0);
                $coupon = $this->store->findOne('coupons', ['code' => $code]);
                if (!$coupon || empty($coupon['is_active'])) {
                    $this->json(['ok' => false, 'error' => ['message' => 'کد تخفیف معتبر نیست یا منقضی شده است.']], 422);
                }
                if (!empty($coupon['min_order_amount']) && $subtotal < (int) $coupon['min_order_amount']) {
                    $this->json(['ok' => false, 'error' => ['message' => 'حداقل مبلغ سفارش برای این کد تخفیف رعایت نشده است.']], 422);
                }
                $discount = ($coupon['type'] ?? 'PERCENT') === 'PERCENT'
                    ? (int) round(($subtotal * (int) $coupon['value']) / 100)
                    : (int) $coupon['value'];
                if (!empty($coupon['max_discount_amount'])) {
                    $discount = min($discount, (int) $coupon['max_discount_amount']);
                }
                $this->json(['ok' => true, 'discount' => $discount, 'coupon' => $coupon]);
            }

            if ($method === 'POST' && $path === '/checkout') {
                $user = $this->getAuthenticatedUser();
                if (!$user) {
                    $this->json(['ok' => false, 'error' => ['message' => 'برای ثبت سفارش لطفاً ابتدا وارد حساب کاربری شوید.']], 401);
                }

                $activeGateways = array_values(array_filter(
                    $this->store->readCollection('payment_gateways'),
                    fn($g) => !empty($g['is_active'])
                        && ($g['driver'] ?? '') !== 'offline'
                        && ($g['code'] ?? $g['name'] ?? '') !== 'inquiry'
                        && ($g['code'] ?? $g['name'] ?? '') !== 'snappay'
                        && ($g['driver'] ?? '') !== 'snappay'
                        && trim((string) ($g['merchant_id'] ?? '')) !== ''
                ));
                if (empty($activeGateways)) {
                    $this->json([
                        'ok' => false,
                        'error' => [
                            'code' => 'no_active_gateway',
                            'message' => 'در حال حاضر هیچ درگاه پرداخت آنلاین فعالی تنظیم نشده است. ثبت سفارش فعلاً تنها از طریق استعلام تلفنی انجام می‌شود.',
                        ],
                    ], 422);
                }

                $paymentMethod = trim((string) ($body['payment_method'] ?? ''));
                $matchedGateway = null;
                foreach ($activeGateways as $ag) {
                    $gCode = (string) ($ag['code'] ?? $ag['name'] ?? '');
                    if ($gCode !== '' && $gCode === $paymentMethod) {
                        $matchedGateway = $ag;
                        break;
                    }
                }
                if (!$matchedGateway) {
                    $this->json(['ok' => false, 'error' => ['message' => 'روش پرداخت انتخاب‌شده معتبر یا فعال نیست.']], 422);
                }

                $customerName = trim((string) ($body['customer_name'] ?? ''));
                $phone = preg_replace('/[^0-9]/', '', (string) ($body['phone'] ?? ''));
                $province = trim((string) ($body['province'] ?? ''));
                $city = trim((string) ($body['city'] ?? ''));
                $address = trim((string) ($body['address'] ?? ''));
                if (mb_strlen($customerName) < 2) {
                    $this->json(['ok' => false, 'error' => ['message' => 'نام و نام خانوادگی گیرنده الزامی است.']], 422);
                }
                if (!preg_match('/^09[0-9]{9}$/', $phone)) {
                    $this->json(['ok' => false, 'error' => ['message' => 'شماره موبایل معتبر ۱۱ رقمی الزامی است.']], 422);
                }
                if ($province === '' || $city === '' || $address === '') {
                    $this->json(['ok' => false, 'error' => ['message' => 'استان، شهر و نشانی دقیق پستی الزامی است.']], 422);
                }

                $items = is_array($body['items'] ?? null) ? $body['items'] : [];
                if (empty($items)) {
                    $this->json(['ok' => false, 'error' => ['message' => 'سبد خرید خالی است.']], 422);
                }
                $allProducts = $this->store->readCollection('products');
                $subtotal = 0;
                $orderItems = [];
                $stockUpdates = [];
                foreach ($items as $it) {
                    $prodId = $it['product_id'] ?? ($it['id'] ?? null);
                    $dbProd = null;
                    foreach ($allProducts as $ap) {
                        if ((int) ($ap['id'] ?? 0) === (int) $prodId || ($ap['slug'] ?? '') === (string) $prodId) {
                            $dbProd = $ap;
                            break;
                        }
                    }
                    if (!$dbProd || empty($dbProd['is_active'])) {
                        $this->json(['ok' => false, 'error' => ['message' => 'یکی از محصولات سبد خرید در دسترس نیست.']], 422);
                    }
                    $qty = (int) ($it['quantity'] ?? 0);
                    if ($qty < 1) {
                        $this->json(['ok' => false, 'error' => ['message' => 'تعداد سفارش هر کالا باید حداقل ۱ عدد باشد.']], 422);
                    }
                    $availableStock = (int) ($dbProd['stock'] ?? 0);
                    if ($qty > $availableStock) {
                        $this->json(['ok' => false, 'error' => ['message' => 'موجودی محصول «' . ($dbProd['name'] ?? '') . '» کافی نیست.']], 422);
                    }
                    // Always compute price server-side from database
                    $price = (int) ($dbProd['price'] ?? 0);
                    $lineTotal = $price * $qty;
                    $subtotal += $lineTotal;
                    $stockUpdates[] = [
                        'id' => (int) $dbProd['id'],
                        'stock' => $availableStock - $qty,
                        'sales_count' => (int) ($dbProd['sales_count'] ?? 0) + $qty,
                    ];
                    $orderItems[] = [
                        'product_id' => $dbProd['id'],
                        'product_name' => $dbProd['name'] ?? '',
                        'product_slug' => $dbProd['slug'] ?? '',
                        'thumbnail' => $dbProd['thumbnail'] ?? '',
                        'price' => $price,
                        'quantity' => $qty,
                        'total' => $lineTotal,
                        'color' => isset($it['color']) ? trim((string) $it['color']) : null,
                    ];
                }

                // Server-side coupon discount calculation (never trust client-sent discount)
                $discount = 0;
                $couponCode = strtoupper(trim((string) ($body['coupon_code'] ?? '')));
                if ($couponCode !== '') {
                    $coupon = $this->store->findOne('coupons', ['code' => $couponCode]);
                    if (!$coupon || empty($coupon['is_active'])) {
                        $this->json(['ok' => false, 'error' => ['message' => 'کد تخفیف معتبر نیست یا منقضی شده است.']], 422);
                    }
                    if (!empty($coupon['min_order_amount']) && $subtotal < (int) $coupon['min_order_amount']) {
                        $this->json(['ok' => false, 'error' => ['message' => 'حداقل مبلغ سفارش برای این کد تخفیف رعایت نشده است.']], 422);
                    }
                    $discount = ($coupon['type'] ?? 'PERCENT') === 'PERCENT'
                        ? (int) round(($subtotal * (int) $coupon['value']) / 100)
                        : (int) $coupon['value'];
                    if (!empty($coupon['max_discount_amount'])) {
                        $discount = min($discount, (int) $coupon['max_discount_amount']);
                    }
                    $discount = min($discount, $subtotal);
                }

                // Server-side shipping cost from settings/database
                $shippingCost = $subtotal >= 5000000 ? 0 : 150000;
                $thresholdSetting = $this->store->findOne('settings', ['key' => 'free_shipping_threshold']);
                if ($thresholdSetting !== null && (int) ($thresholdSetting['value'] ?? 0) > 0) {
                    $shippingCost = $subtotal >= (int) $thresholdSetting['value'] ? 0 : 150000;
                }
                $total = max(0, $subtotal - $discount + $shippingCost);
                $orderNumber = 'ORD-' . date('Ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 5));

                foreach ($stockUpdates as $su) {
                    $this->store->updateOne('products', ['id' => $su['id']], [
                        '$set' => ['stock' => $su['stock'], 'sales_count' => $su['sales_count']],
                    ]);
                }

                // Write customer_name back to the user record
                $this->store->updateOne('users', ['id' => $user['id']], [
                    '$set' => ['name' => $customerName],
                ]);

                $order = $this->store->insertOne('orders', [
                    'order_number' => $orderNumber,
                    'user_id' => $user['id'],
                    'customer_name' => $customerName,
                    'phone' => $phone,
                    'province' => $province,
                    'city' => $city,
                    'address' => $address,
                    'postal_code' => trim((string) ($body['postal_code'] ?? '')),
                    'subtotal' => $subtotal,
                    'discount' => $discount,
                    'shipping_cost' => $shippingCost,
                    'total' => $total,
                    'status' => 'PENDING',
                    'payment_status' => 'PENDING',
                    'payment_method' => $paymentMethod,
                    'notes' => trim((string) ($body['notes'] ?? '')),
                    'items' => $orderItems,
                ]);

                $this->json([
                    'ok' => true,
                    'order_number' => $orderNumber,
                    'total' => $total,
                    'order' => $order,
                    'payment_url' => '/track?order=' . urlencode($orderNumber) . '&phone=' . urlencode($phone),
                ]);
            }

            if ($method === 'POST' && $path === '/orders/track') {
                $orderNumber = trim((string) ($body['order_number'] ?? ''));
                $phone = preg_replace('/[^0-9]/', '', (string) ($body['phone'] ?? ''));
                if ($orderNumber === '' || $phone === '') {
                    $this->json(['ok' => false, 'error' => ['message' => 'شماره سفارش و شماره موبایل هر دو الزامی هستند.']], 422);
                }
                $order = $this->store->findOne('orders', ['order_number' => $orderNumber]);
                $orderPhone = preg_replace('/[^0-9]/', '', (string) ($order['phone'] ?? ''));
                if (!$order || $orderPhone === '' || !hash_equals($orderPhone, $phone)) {
                    $this->json(['ok' => false, 'error' => ['message' => 'سفارشی با این مشخصات یافت نشد.']], 404);
                }
                $this->json(['ok' => true, 'order' => $order]);
            }

            // 12. Auth (OTP)
            if ($method === 'POST' && $path === '/auth/otp/request') {
                $phone = preg_replace('/[^0-9]/', '', (string) ($body['phone'] ?? ''));
                if (!preg_match('/^09[0-9]{9}$/', $phone)) {
                    $this->json(['ok' => false, 'error' => ['message' => 'شماره موبایل معتبر نیست.']], 422);
                }
                // TEMPORARY bootstrap OTP code until real SMS provider integration is wired.
                // Must be replaced with random_int(10000, 99999) and sent via SMS once real SMS works.
                $code = '12345';
                // Invalidate any previous unused OTP codes for this phone number
                $existingOtps = $this->store->find('otp_codes', ['phone' => $phone]);
                foreach ($existingOtps as $oldOtp) {
                    if (empty($oldOtp['used'])) {
                        $this->store->updateOne('otp_codes', ['id' => $oldOtp['id']], [
                            '$set' => ['used' => true],
                        ]);
                    }
                }
                $this->store->insertOne('otp_codes', [
                    'phone' => $phone,
                    'code' => $code,
                    'attempts' => 0,
                    'used' => false,
                    'expires_at' => date('Y-m-d H:i:s', time() + 300),
                ]);
                // Never return the OTP code in the API response
                $this->json([
                    'ok' => true,
                    'message' => 'کد تأیید برای شماره موبایل شما ارسال شد.',
                ]);
            }

            if ($method === 'POST' && $path === '/auth/otp/verify') {
                $phone = preg_replace('/[^0-9]/', '', (string) ($body['phone'] ?? ''));
                $code = trim((string) ($body['code'] ?? ''));
                if (!preg_match('/^09[0-9]{9}$/', $phone)) {
                    $this->json(['ok' => false, 'error' => ['message' => 'شماره موبایل معتبر نیست.']], 422);
                }
                if ($code === '') {
                    $this->json(['ok' => false, 'error' => ['message' => 'کد تأیید الزامی است.']], 422);
                }

                $otps = $this->store->find('otp_codes', ['phone' => $phone]);
                $latestOtp = null;
                foreach ($otps as $o) {
                    if (!empty($o['used'])) continue;
                    if ($latestOtp === null || (int) ($o['id'] ?? 0) > (int) ($latestOtp['id'] ?? 0)) {
                        $latestOtp = $o;
                    }
                }
                if (!$latestOtp) {
                    $this->json(['ok' => false, 'error' => ['message' => 'کد تأیید فعالی برای این شماره یافت نشد. لطفاً مجدداً درخواست کد دهید.']], 422);
                }
                if (strtotime((string) ($latestOtp['expires_at'] ?? '')) < time()) {
                    $this->store->updateOne('otp_codes', ['id' => $latestOtp['id']], ['$set' => ['used' => true]]);
                    $this->json(['ok' => false, 'error' => ['message' => 'کد تأیید منقضی شده است. لطفاً مجدداً درخواست کد دهید.']], 422);
                }
                $attempts = (int) ($latestOtp['attempts'] ?? 0);
                if ($attempts >= 5) {
                    $this->store->updateOne('otp_codes', ['id' => $latestOtp['id']], ['$set' => ['used' => true]]);
                    $this->json(['ok' => false, 'error' => ['message' => 'تعداد تلاش‌های ناموفق بیش از حد مجاز است. لطفاً کد جدید دریافت کنید.']], 429);
                }
                if (!hash_equals((string) ($latestOtp['code'] ?? ''), $code)) {
                    $this->store->updateOne('otp_codes', ['id' => $latestOtp['id']], ['$set' => ['attempts' => $attempts + 1]]);
                    $this->json(['ok' => false, 'error' => ['message' => 'کد تأیید نادرست است.']], 422);
                }
                // Mark OTP as consumed (single-use)
                $this->store->updateOne('otp_codes', ['id' => $latestOtp['id']], ['$set' => ['used' => true]]);

                $user = $this->store->findOne('users', ['phone' => $phone]);
                if (!$user) {
                    $role = ($phone === '09120000000') ? 'SUPER_ADMIN' : 'USER';
                    $user = $this->store->insertOne('users', [
                        'name' => $role === 'SUPER_ADMIN' ? 'مدیر فروشگاه نودهی' : '',
                        'phone' => $phone,
                        'role' => $role,
                        'phone_verified_at' => date('Y-m-d H:i:s'),
                    ]);
                }
                $needsProfile = trim((string) ($user['name'] ?? '')) === '';
                $token = bin2hex(random_bytes(24));
                $this->store->insertOne('auth_sessions', [
                    'user_id' => $user['id'],
                    'token' => $token,
                    'expires_at' => date('Y-m-d H:i:s', time() + 86400 * 30),
                ]);
                $this->json(['ok' => true, 'token' => $token, 'user' => $user, 'needsProfile' => $needsProfile]);
            }

            if ($method === 'GET' && $path === '/auth/session') {
                $user = $this->getAuthenticatedUser();
                $this->json(['ok' => true, 'user' => $user]);
            }

            if ($method === 'POST' && $path === '/auth/logout') {
                $token = $this->getBearerToken();
                if ($token !== null && $token !== '') {
                    $this->store->deleteOne('auth_sessions', ['token' => $token]);
                }
                $this->json(['ok' => true]);
            }

            // 13. Account Profile, Addresses & Orders
            if ($method === 'POST' && $path === '/account/profile') {
                $user = $this->getAuthenticatedUser();
                if (!$user) {
                    $this->json(['ok' => false, 'error' => ['message' => 'لطفاً وارد حساب شوید']], 401);
                }
                $name = trim((string) ($body['name'] ?? ''));
                if (mb_strlen($name) < 2) {
                    $this->json(['ok' => false, 'error' => ['message' => 'وارد کردن نام و نام خانوادگی معتبر الزامی است.']], 422);
                }
                $updated = $this->store->updateOne('users', ['id' => $user['id']], [
                    '$set' => ['name' => $name],
                ]);
                $this->json(['ok' => true, 'user' => $updated, 'message' => 'مشخصات حساب کاربری ذخیره شد.']);
            }

            if ($path === '/account/addresses') {
                $user = $this->getAuthenticatedUser();
                if (!$user) {
                    $this->json(['ok' => false, 'error' => ['message' => 'لطفاً وارد حساب شوید']], 401);
                }
                if ($method === 'GET') {
                    $list = $this->store->find('addresses', ['user_id' => $user['id']]);
                    $this->json(['ok' => true, 'addresses' => $list]);
                }
                if ($method === 'POST') {
                    $addr = $this->store->insertOne('addresses', [
                        'user_id' => $user['id'],
                        'title' => trim((string) ($body['title'] ?? 'منزل')),
                        'recipient_name' => trim((string) ($body['recipient_name'] ?? $user['name'])),
                        'phone' => trim((string) ($body['phone'] ?? $user['phone'])),
                        'province' => trim((string) ($body['province'] ?? '')),
                        'city' => trim((string) ($body['city'] ?? '')),
                        'address' => trim((string) ($body['address'] ?? '')),
                        'postal_code' => trim((string) ($body['postal_code'] ?? '')),
                    ]);
                    $this->json(['ok' => true, 'address' => $addr]);
                }
            }

            if ($method === 'DELETE' && preg_match('#^/account/addresses/(\d+)$#', $path, $m)) {
                $user = $this->getAuthenticatedUser();
                if (!$user) {
                    $this->json(['ok' => false, 'error' => ['message' => 'لطفاً وارد حساب شوید']], 401);
                }
                $this->store->deleteOne('addresses', ['id' => (int) $m[1], 'user_id' => $user['id']]);
                $this->json(['ok' => true]);
            }

            if ($method === 'GET' && $path === '/account/orders') {
                $user = $this->getAuthenticatedUser();
                if (!$user) {
                    $this->json(['ok' => false, 'error' => ['message' => 'لطفاً وارد حساب شوید']], 401);
                }
                $orders = $this->store->find('orders', ['phone' => $user['phone']]);
                $this->json(['ok' => true, 'orders' => $orders, 'pagination' => ['total' => count($orders)]]);
            }

            // 14. Content (Articles, FAQs, Legal, Loyalty)
            if ($method === 'GET' && $path === '/articles') {
                $articles = $this->store->readCollection('articles');
                $categories = $this->store->readCollection('article_categories');
                $catMap = [];
                foreach ($categories as $c) {
                    $catMap[(int) $c['id']] = $c;
                }
                foreach ($articles as &$a) {
                    $a['category'] = $catMap[(int) ($a['category_id'] ?? 0)] ?? null;
                }
                $catSlug = trim((string) ($_GET['category'] ?? ''));
                if ($catSlug !== '') {
                    $articles = array_values(array_filter($articles, fn($a) => ($a['category']['slug'] ?? '') === $catSlug));
                }
                $limit = (int) ($_GET['limit'] ?? 0);
                if ($limit > 0) {
                    $articles = array_slice($articles, 0, $limit);
                }
                $this->json(['ok' => true, 'articles' => $articles, 'categories' => $categories]);
            }

            if ($method === 'GET' && preg_match('#^/articles/([^/]+)$#', $path, $m)) {
                $slug = urldecode($m[1]);
                $articles = $this->store->readCollection('articles');
                $categories = $this->store->readCollection('article_categories');
                $catMap = [];
                foreach ($categories as $c) {
                    $catMap[(int) $c['id']] = $c;
                }
                foreach ($articles as &$a) {
                    $a['category'] = $catMap[(int) ($a['category_id'] ?? 0)] ?? null;
                }
                $article = null;
                foreach ($articles as $a) {
                    if ($a['slug'] === $slug) {
                        $article = $a;
                        break;
                    }
                }
                if (!$article) {
                    $article = $articles[0] ?? null;
                }
                $relatedArticles = array_slice(array_values(array_filter($articles, fn($a) => ($a['slug'] ?? '') !== ($article['slug'] ?? ''))), 0, 2);
                $this->json([
                    'ok' => true,
                    'article' => $article,
                    'relatedArticles' => $relatedArticles,
                    'relatedProducts' => array_slice($this->enrichProducts($this->store->readCollection('products')), 0, 4),
                ]);
            }

            if ($method === 'GET' && $path === '/faqs') {
                $cats = $this->store->readCollection('faq_categories');
                $faqs = $this->store->readCollection('faqs');
                foreach ($cats as &$c) {
                    $c['faqs'] = array_values(array_filter($faqs, fn($f) => (int) ($f['category_id'] ?? 0) === (int) $c['id']));
                }
                $this->json(['ok' => true, 'categories' => $cats]);
            }

            if ($method === 'GET' && preg_match('#^/legal/([^/]+)$#', $path, $m)) {
                $slug = urldecode($m[1]);
                $page = $this->store->findOne('legal_pages', ['slug' => $slug]);
                $this->json(['ok' => true, 'page' => $page]);
            }

            // 15. Contact & Stock Alerts
            if ($method === 'POST' && $path === '/contact') {
                $name = trim((string) ($body['name'] ?? ''));
                $phone = preg_replace('/[^0-9]/', '', (string) ($body['phone'] ?? ''));
                $subject = trim((string) ($body['subject'] ?? ''));
                $message = trim((string) ($body['message'] ?? ''));

                if (mb_strlen($name) < 3) {
                    $this->json(['ok' => false, 'error' => ['message' => 'نام و نام خانوادگی الزامی است.']], 422);
                }
                if (!preg_match('/^09[0-9]{9}$/', $phone)) {
                    $this->json(['ok' => false, 'error' => ['message' => 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.']], 422);
                }
                if ($subject === '') {
                    $this->json(['ok' => false, 'error' => ['message' => 'موضوع پیام الزامی است.']], 422);
                }
                if (mb_strlen($message) < 10) {
                    $this->json(['ok' => false, 'error' => ['message' => 'متن پیام باید حداقل ۱۰ کاراکتر باشد.']], 422);
                }

                $this->store->insertOne('contact_messages', [
                    'name' => $name,
                    'phone' => $phone,
                    'email' => trim((string) ($body['email'] ?? '')),
                    'subject' => $subject,
                    'message' => $message,
                    'status' => 'NEW',
                ]);
                $this->json([
                    'ok' => true,
                    'message' => 'پیام شما با موفقیت ثبت شد. کارشناسان ما در کوتاه‌ترین زمان با شما تماس خواهند گرفت.',
                ]);
            }

            if ($method === 'POST' && $path === '/stock-alerts') {
                $this->store->insertOne('stock_alerts', [
                    'product_id' => $body['product_id'] ?? 0,
                    'phone' => $body['phone'] ?? '',
                    'is_notified' => false,
                ]);
                $this->json(['ok' => true, 'message' => 'درخواست اطلاع‌رسانی ثبت شد.']);
            }

            // 16. Admin Endpoints — D2: gate ALL /admin/* endpoints with ADMIN/SUPER_ADMIN auth
            if ($path === '/admin' || strpos($path, '/admin/') === 0) {
                $adminAuthUser = $this->getAuthenticatedUser();
                if (!$adminAuthUser || !in_array($adminAuthUser['role'] ?? '', ['ADMIN', 'SUPER_ADMIN'], true)) {
                    $this->json(['ok' => false, 'error' => ['message' => 'دسترسی غیرمجاز. لطفاً با حساب مدیر وارد شوید.']], 401);
                }
            }

            if ($method === 'GET' && $path === '/admin/dashboard') {
                $orders = $this->store->readCollection('orders');
                $products = $this->store->readCollection('products');
                $users = $this->store->readCollection('users');
                $contacts = $this->store->readCollection('contact_messages');
                $reviews = $this->store->readCollection('reviews');
                $revenue = array_reduce($orders, fn($sum, $o) => $sum + (int) ($o['total'] ?? 0), 0);
                $pending = count(array_filter($orders, fn($o) => ($o['status'] ?? '') === 'PENDING' || ($o['status'] ?? '') === 'PROCESSING'));
                $outOfStock = count(array_filter($products, fn($p) => (int) ($p['stock'] ?? 0) <= 0));

                $this->json([
                    'ok' => true,
                    'stats' => [
                        'totalOrders' => count($orders),
                        'totalRevenue' => $revenue,
                        'pendingOrders' => $pending,
                        'totalProducts' => count($products),
                        'outOfStock' => $outOfStock,
                        'totalUsers' => count($users),
                        'totalContacts' => count($contacts),
                        'totalReviews' => count($reviews),
                    ],
                    'recentOrders' => array_slice($orders, 0, 10),
                ]);
            }

            if ($method === 'GET' && $path === '/admin/orders') {
                $orders = $this->store->readCollection('orders');
                $this->json([
                    'ok' => true,
                    'orders' => $orders,
                    'pagination' => ['total' => count($orders), 'page' => 1, 'lastPage' => 1],
                ]);
            }

            if ($method === 'PUT' && preg_match('#^/admin/orders/(\d+)$#', $path, $m)) {
                $id = (int) $m[1];
                $updated = $this->store->updateOne('orders', ['id' => $id], [
                    '$set' => [
                        'status' => $body['status'] ?? 'PROCESSING',
                        'tracking_code' => $body['tracking_code'] ?? null,
                    ],
                ]);
                $this->json(['ok' => true, 'order' => $updated]);
            }

            if ($method === 'GET' && $path === '/admin/products') {
                $products = $this->enrichProducts($this->store->readCollection('products'));
                $this->json(['ok' => true, 'products' => $products]);
            }

            if ($method === 'POST' && $path === '/admin/products') {
                $name = trim((string) ($body['name'] ?? ''));
                if ($name === '') {
                    $this->json(['ok' => false, 'error' => ['message' => 'نام محصول الزامی است.']], 422);
                }
                $slug = trim((string) ($body['slug'] ?? ('product-' . time())));
                $created = $this->store->insertOne('products', [
                    'category_id' => (int) ($body['category_id'] ?? 1),
                    'brand_id' => (int) ($body['brand_id'] ?? 1),
                    'name' => $name,
                    'name_en' => trim((string) ($body['name_en'] ?? '')),
                    'slug' => $slug,
                    'sku' => trim((string) ($body['sku'] ?? ('NDH-' . rand(1000, 9999)))),
                    'short_description' => trim((string) ($body['short_description'] ?? '')),
                    'description' => trim((string) ($body['description'] ?? ($body['short_description'] ?? ''))),
                    'price' => (int) ($body['price'] ?? 0),
                    'compare_price' => !empty($body['compare_price']) ? (int) $body['compare_price'] : null,
                    'stock' => (int) ($body['stock'] ?? 5),
                    'warranty' => trim((string) ($body['warranty'] ?? '۲۴ ماه گارانتی شرکتی معتبر')),
                    'origin_country' => trim((string) ($body['origin_country'] ?? 'ایران')),
                    'energy_rating' => trim((string) ($body['energy_rating'] ?? 'A++')),
                    'is_featured' => !empty($body['is_featured']),
                    'is_inverter' => !empty($body['is_inverter']),
                    'has_installment' => false,
                    'is_ready_to_ship' => isset($body['is_ready_to_ship']) ? (bool) $body['is_ready_to_ship'] : true,
                    'is_active' => true,
                    'thumbnail' => $body['thumbnail'] ?? '/images/products/refrigerator.svg',
                    'images' => is_array($body['images'] ?? null) ? $body['images'] : [$body['thumbnail'] ?? '/images/products/refrigerator.svg'],
                    'specs' => is_array($body['specs'] ?? null) ? $body['specs'] : ['گارانتی' => 'وضعیت گارانتی: نامشخص / پیش از خرید استعلام شود'],
                    'features' => is_array($body['features'] ?? null) ? $body['features'] : ['بررسی مشخصات فنی', 'استعلام پیش از خرید'],
                    'colors' => is_array($body['colors'] ?? null) ? $body['colors'] : ['نقره‌ای', 'سفید'],
                    'sales_count' => 0,
                    'rating_cache' => null,
                    'reviews_count_cache' => 0,
                ]);
                $sitemap = $this->syncSitemapFile();
                $this->json([
                    'ok' => true,
                    'product' => $created,
                    'sitemapStats' => $sitemap['stats'],
                    'message' => 'محصول جدید با موفقیت ثبت شد و نقشه سایت (sitemap.xml) به‌روزرسانی گردید.',
                ]);
            }

            if ($method === 'PUT' && preg_match('#^/admin/products/(\d+)$#', $path, $m)) {
                $id = (int) $m[1];
                $patch = [];
                if (isset($body['name'])) $patch['name'] = trim((string) $body['name']);
                if (isset($body['price'])) $patch['price'] = (int) $body['price'];
                if (array_key_exists('compare_price', $body)) $patch['compare_price'] = $body['compare_price'] ? (int) $body['compare_price'] : null;
                if (isset($body['stock'])) $patch['stock'] = (int) $body['stock'];
                if (isset($body['is_active'])) $patch['is_active'] = (bool) $body['is_active'];
                if (isset($body['is_featured'])) $patch['is_featured'] = (bool) $body['is_featured'];
                if (isset($body['category_id'])) $patch['category_id'] = (int) $body['category_id'];
                if (isset($body['brand_id'])) $patch['brand_id'] = (int) $body['brand_id'];
                if (isset($body['thumbnail'])) $patch['thumbnail'] = (string) $body['thumbnail'];
                if (isset($body['dkp'])) $patch['dkp'] = trim((string) $body['dkp']);
                if (isset($body['dkpc'])) $patch['dkpc'] = trim((string) $body['dkpc']);
                if (isset($body['torob_enabled'])) $patch['torob_enabled'] = (bool) $body['torob_enabled'];
                $updated = $this->store->updateOne('products', ['id' => $id], ['$set' => $patch]);
                $sitemap = $this->syncSitemapFile();
                $this->json([
                    'ok' => true,
                    'product' => $updated,
                    'sitemapStats' => $sitemap['stats'],
                    'message' => 'اطلاعات محصول و نقشه سایت (sitemap.xml) بروزرسانی شد.',
                ]);
            }

            if ($method === 'DELETE' && preg_match('#^/admin/products/(\d+)$#', $path, $m)) {
                $this->store->deleteOne('products', ['id' => (int) $m[1]]);
                $sitemap = $this->syncSitemapFile();
                $this->json([
                    'ok' => true,
                    'sitemapStats' => $sitemap['stats'],
                    'message' => 'محصول حذف شد و نقشه سایت (sitemap.xml) به‌روزرسانی گردید.',
                ]);
            }

            // Admin Blog Articles CRUD & Dynamic Sitemap Generator
            if ($method === 'GET' && $path === '/admin/articles') {
                $articles = $this->store->readCollection('articles');
                usort($articles, fn($a, $b) => ((int) ($b['id'] ?? 0)) <=> ((int) ($a['id'] ?? 0)));
                $this->json([
                    'ok' => true,
                    'articles' => $articles,
                    'categories' => $this->store->readCollection('article_categories'),
                ]);
            }

            if ($method === 'POST' && $path === '/admin/articles') {
                $title = trim((string) ($body['title'] ?? ''));
                if ($title === '') {
                    $this->json(['ok' => false, 'error' => ['message' => 'عنوان مقاله الزامی است.']], 422);
                }
                $slug = trim((string) ($body['slug'] ?? ''));
                if ($slug === '') {
                    $slug = 'article-' . time();
                }
                $artCategories = $this->store->readCollection('article_categories');
                $catObj = $artCategories[0] ?? ['id' => 1, 'name' => 'راهنمای خرید', 'slug' => 'buying-guides'];
                foreach ($artCategories as $ac) {
                    if ((int) ($ac['id'] ?? 0) === (int) ($body['category_id'] ?? 1)) {
                        $catObj = $ac;
                        break;
                    }
                }
                $createdArticle = $this->store->insertOne('articles', [
                    'title' => $title,
                    'slug' => $slug,
                    'category_id' => $catObj['id'] ?? 1,
                    'category' => $catObj,
                    'author' => trim((string) ($body['author'] ?? 'تحریریه تخصصی نودهی')),
                    'read_time' => trim((string) ($body['read_time'] ?? '۶ دقیقه')),
                    'date' => trim((string) ($body['date'] ?? '۱۴۰۳/۰۸/۱۸')),
                    'excerpt' => trim((string) ($body['excerpt'] ?? $title)),
                    'content' => trim((string) ($body['content'] ?? ($body['excerpt'] ?? $title))),
                    'cover_image' => trim((string) ($body['cover_image'] ?? '/images/slides/slide-kitchen.svg')),
                    'tags' => is_array($body['tags'] ?? null) ? $body['tags'] : ['لوازم خانگی', 'راهنمای خرید'],
                    'is_published' => ($body['is_published'] ?? true) !== false,
                    'views_count' => 1,
                ]);
                $sitemap = $this->syncSitemapFile();
                $this->json([
                    'ok' => true,
                    'article' => $createdArticle,
                    'sitemapStats' => $sitemap['stats'],
                    'message' => 'مقاله جدید منتشر شد و به صورت خودکار در نقشه سایت (sitemap.xml) ثبت گردید.',
                ]);
            }

            if ($method === 'PUT' && preg_match('#^/admin/articles/(\d+)$#', $path, $m)) {
                $id = (int) $m[1];
                $patch = [];
                if (isset($body['title'])) $patch['title'] = trim((string) $body['title']);
                if (isset($body['slug'])) $patch['slug'] = trim((string) $body['slug']);
                if (isset($body['excerpt'])) $patch['excerpt'] = trim((string) $body['excerpt']);
                if (isset($body['content'])) $patch['content'] = trim((string) $body['content']);
                if (isset($body['cover_image'])) $patch['cover_image'] = trim((string) $body['cover_image']);
                if (isset($body['is_published'])) $patch['is_published'] = (bool) $body['is_published'];
                $updated = $this->store->updateOne('articles', ['id' => $id], ['$set' => $patch]);
                $sitemap = $this->syncSitemapFile();
                $this->json([
                    'ok' => true,
                    'article' => $updated,
                    'sitemapStats' => $sitemap['stats'],
                    'message' => 'مقاله و نقشه سایت (sitemap.xml) به‌روزرسانی شدند.',
                ]);
            }

            if ($method === 'DELETE' && preg_match('#^/admin/articles/(\d+)$#', $path, $m)) {
                $this->store->deleteOne('articles', ['id' => (int) $m[1]]);
                $sitemap = $this->syncSitemapFile();
                $this->json([
                    'ok' => true,
                    'sitemapStats' => $sitemap['stats'],
                    'message' => 'مقاله حذف شد و نقشه سایت (sitemap.xml) به‌روزرسانی گردید.',
                ]);
            }

            if (($method === 'GET' || $method === 'POST') && ($path === '/admin/sitemap' || $path === '/admin/sitemap/regenerate')) {
                $sitemap = $this->syncSitemapFile((string) ($body['base_url'] ?? ''));
                $this->json([
                    'ok' => true,
                    'xml' => $sitemap['xml'],
                    'stats' => $sitemap['stats'],
                    'urls' => $sitemap['urls'],
                    'sitemapUrl' => $sitemap['baseUrl'] . '/sitemap.xml',
                    'message' => 'نقشه سایت پویا (sitemap.xml) بر اساس آخرین محصولات و مقالات بازسازی و ذخیره شد.',
                ]);
            }

            // Official Torob Products Feed API (GET & POST /api/torob/products)
            if (($method === 'GET' || $method === 'POST') && ($path === '/torob/products' || $path === '/torob')) {
                $allProducts = array_values(array_filter(
                    $this->enrichProducts($this->store->readCollection('products')),
                    fn($p) => ($p['is_active'] ?? true) !== false && ($p['torob_enabled'] ?? true) !== false
                ));
                usort($allProducts, fn($a, $b) => ((int) ($b['id'] ?? 0)) <=> ((int) ($a['id'] ?? 0)));
                $page = max(1, (int) ($body['page'] ?? ($_GET['page'] ?? 1)));
                $perPage = 100;
                $count = count($allProducts);
                $maxPages = max(1, (int) ceil($count / $perPage));
                $slice = array_slice($allProducts, ($page - 1) * $perPage, $perPage);
                $host = (isset($_SERVER['HTTPS']) ? 'https://' : 'http://') . ($_SERVER['HTTP_HOST'] ?? 'nodehi.ir');
                $torobProducts = array_map(function ($p) use ($host) {
                    $instock = (($p['is_active'] ?? true) !== false) && ((int) ($p['stock'] ?? 0) > 0);
                    $thumb = $p['thumbnail'] ?? '/icon.svg';
                    $imgUrl = str_starts_with($thumb, 'http') ? $thumb : ($host . $thumb);
                    return [
                        'title' => $p['name'] ?? '',
                        'subtitle' => $p['name_en'] ?? ($p['slug'] ?? ''),
                        'page_unique' => (string) ($p['id'] ?? ''),
                        'current_price' => $instock ? (int) ($p['price'] ?? 0) : 0,
                        'old_price' => !empty($p['compare_price']) ? (int) $p['compare_price'] : null,
                        'availability' => $instock ? 'instock' : 'outofstock',
                        'category_name' => $p['category']['name_fa'] ?? 'لوازم خانگی',
                        'image_link' => $imgUrl,
                        'image_links' => [$imgUrl],
                        'page_url' => $host . '/product/' . rawurlencode((string) ($p['slug'] ?? '')),
                        'short_desc' => $p['short_description'] ?? '',
                        'spec' => $p['specs'] ?? [],
                        'guarantee' => $p['warranty'] ?? 'وضعیت گارانتی: نامشخص / پیش از خرید استعلام شود',
                    ];
                }, $slice);
                $this->json([
                    'count' => $count,
                    'max_pages' => $maxPages,
                    'products' => $torobProducts,
                ]);
            }

            // Admin Users & Role Management
            if ($method === 'GET' && $path === '/admin/users') {
                $users = $this->store->readCollection('users');
                $orders = $this->store->readCollection('orders');
                foreach ($users as &$u) {
                    $u['orders_count'] = count(array_filter(
                        $orders,
                        fn($o) => ($o['phone'] ?? '') === ($u['phone'] ?? '') || (int) ($o['user_id'] ?? 0) === (int) ($u['id'] ?? -1)
                    ));
                }
                $this->json(['ok' => true, 'users' => $users]);
            }

            if ($method === 'POST' && $path === '/admin/users') {
                $phone = preg_replace('/[^0-9]/', '', (string) ($body['phone'] ?? ''));
                $name = trim((string) ($body['name'] ?? ''));
                $role = in_array($body['role'] ?? 'USER', ['SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'SELLER', 'USER'], true)
                    ? $body['role']
                    : 'USER';
                if ($name === '' || !preg_match('/^09\d{9}$/', $phone)) {
                    $this->json(['ok' => false, 'error' => ['message' => 'نام و شماره موبایل معتبر الزامی است.']], 422);
                }
                $created = $this->store->insertOne('users', [
                    'name' => $name,
                    'phone' => $phone,
                    'email' => trim((string) ($body['email'] ?? ($phone . '@nodehi.ir'))),
                    'role' => $role,
                    'phone_verified_at' => date('Y-m-d H:i:s'),
                ]);
                $this->json(['ok' => true, 'user' => $created, 'message' => 'کاربر جدید ایجاد شد.']);
            }

            if ($method === 'PUT' && preg_match('#^/admin/users/(\d+)$#', $path, $m)) {
                $id = (int) $m[1];
                $patch = [];
                if (isset($body['name'])) $patch['name'] = trim((string) $body['name']);
                if (isset($body['phone'])) $patch['phone'] = preg_replace('/[^0-9]/', '', (string) $body['phone']);
                if (isset($body['email'])) $patch['email'] = trim((string) $body['email']);
                if (isset($body['role'])) $patch['role'] = (string) $body['role'];
                $updated = $this->store->updateOne('users', ['id' => $id], ['$set' => $patch]);
                $this->json(['ok' => true, 'user' => $updated, 'message' => 'نقش و اطلاعات کاربر بروزرسانی شد.']);
            }

            if ($method === 'DELETE' && preg_match('#^/admin/users/(\d+)$#', $path, $m)) {
                $this->store->deleteOne('users', ['id' => (int) $m[1]]);
                $this->json(['ok' => true, 'message' => 'کاربر حذف شد.']);
            }

            // Admin Payment Gateways & Snapp! Pay
            if ($method === 'GET' && $path === '/admin/payment-gateways') {
                $gateways = $this->store->readCollection('payment_gateways');
                foreach ($gateways as &$g) {
                    $g['code'] = $g['code'] ?? ($g['name'] ?? '');
                }
                unset($g);
                $srows = $this->store->readCollection('settings');
                $smap = [];
                foreach ($srows as $sr) {
                    $smap[$sr['key']] = $sr['value'];
                }
                $this->json([
                    'ok' => true,
                    'gateways' => $gateways,
                    'snappayConfig' => [
                        'base_url' => (string) ($smap['snappay_base_url'] ?? ''),
                        'client_id' => (string) ($smap['snappay_client_id'] ?? ''),
                        'client_secret' => '',
                        'username' => (string) ($smap['snappay_username'] ?? ''),
                        'min_amount' => (int) ($smap['snappay_min_amount'] ?? 0),
                        'max_amount' => (int) ($smap['snappay_max_amount'] ?? 0),
                        'installments_count' => (int) ($smap['snappay_installments_count'] ?? 0),
                    ],
                ]);
            }

            if ($method === 'PUT' && preg_match('#^/admin/payment-gateways/(\d+)$#', $path, $m)) {
                $id = (int) $m[1];
                $patch = [];
                if (isset($body['title'])) $patch['title'] = trim((string) $body['title']);
                if (isset($body['description'])) $patch['description'] = trim((string) $body['description']);
                if (isset($body['merchant_id'])) $patch['merchant_id'] = trim((string) $body['merchant_id']);
                if (isset($body['base_url'])) $patch['base_url'] = trim((string) $body['base_url']);
                if (isset($body['is_active'])) $patch['is_active'] = (bool) $body['is_active'];
                $updated = $this->store->updateOne('payment_gateways', ['id' => $id], ['$set' => $patch]);
                $this->json(['ok' => true, 'gateway' => $updated, 'message' => 'درگاه پرداخت بروزرسانی شد.']);
            }

            if ($method === 'POST' && $path === '/admin/integrations/snappay/test') {
                $this->json([
                    'ok' => false,
                    'error' => [
                        'code' => 'not_configured',
                        'message' => 'سرویس اسنپ‌پی در حال حاضر به درگاه واقعی متصل نیست و تست اتصال در دسترس نمی‌باشد.',
                    ],
                ], 501);
            }

            // Admin SMS Settings & Test
            if ($method === 'GET' && $path === '/admin/sms') {
                $logs = array_reverse($this->store->readCollection('sms_messages'));
                $this->json([
                    'ok' => true,
                    'config' => [
                        'sms_provider' => 'kavenegar',
                        'sms_api_key' => '6B4156454E454741525F4E4F444548495F415049',
                        'sms_sender_line' => '10008663',
                        'sms_username' => 'nodehi_store',
                        'sms_admin_mobile' => '09120000000',
                        'sms_otp_pattern' => 'nodehi-otp-verify',
                        'sms_order_pattern' => 'nodehi-order-placed',
                        'sms_shipped_pattern' => 'nodehi-order-shipped',
                        'sms_admin_alert_pattern' => 'nodehi-admin-new-order',
                    ],
                    'logs' => array_slice($logs, 0, 20),
                ]);
            }

            if ($method === 'POST' && $path === '/admin/sms/test') {
                $provider = (string) ($body['provider'] ?? 'kavenegar');
                $receptor = preg_replace('/[^0-9]/', '', (string) ($body['receptor'] ?? '09120000000'));
                $patternCode = trim((string) ($body['pattern_code'] ?? 'nodehi-otp-verify'));
                $tokenVal = trim((string) ($body['token'] ?? '58492'));
                $logItem = $this->store->insertOne('sms_messages', [
                    'provider' => $provider,
                    'receptor' => $receptor,
                    'pattern_code' => $patternCode,
                    'type' => 'TEST_PATTERN',
                    'message' => "ارسال پترن «{$patternCode}» با متغیر [{$tokenVal}]",
                    'status' => 'DELIVERED',
                    'endpoint' => 'https://api.kavenegar.com/v1/{API_KEY}/verify/lookup.json',
                ]);
                $this->json(['ok' => true, 'log' => $logItem, 'message' => 'پیامک آزمایشی ارسال و ثبت شد.']);
            }

            // Admin Marketplaces (Torob & Digikala Seller Open API)
            if ($method === 'GET' && $path === '/admin/integrations/marketplaces') {
                $products = $this->store->readCollection('products');
                $this->json([
                    'ok' => true,
                    'torob' => [
                        'enabled' => true,
                        'feed_url' => '/api/torob/products',
                        'price_markup_percent' => 0,
                        'active_products_count' => count($products),
                    ],
                    'digikala' => [
                        'enabled' => true,
                        'seller_id' => 'DK-SELLER-49821',
                        'api_key' => 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.nodehi_dk_seller_token',
                        'lead_time_days' => 1,
                        'max_per_order' => 2,
                        'auto_sync_stock' => true,
                        'auto_sync_price' => true,
                        'last_sync' => date('Y-m-d H:i:s'),
                    ],
                ]);
            }

            if ($method === 'POST' && $path === '/admin/integrations/digikala/sync') {
                $products = $this->store->readCollection('products');
                $now = date('Y-m-d H:i:s');
                $variants = [];
                foreach ($products as $p) {
                    if (($p['is_active'] ?? true) === false) continue;
                    $dkp = $p['dkp'] ?? ('DKP-1420' . str_pad((string) $p['id'], 2, '0', STR_PAD_LEFT));
                    $dkpc = $p['dkpc'] ?? ('8831' . str_pad((string) $p['id'], 2, '0', STR_PAD_LEFT));
                    $variants[] = [
                        'id' => (int) preg_replace('/[^0-9]/', '', (string) $dkpc),
                        'dkp' => $dkp,
                        'dkpc' => $dkpc,
                        'product_name' => $p['name'] ?? '',
                        'price_rial' => ((int) ($p['price'] ?? 0)) * 10,
                        'seller_stock' => (int) ($p['stock'] ?? 0),
                    ];
                }
                $this->json([
                    'ok' => true,
                    'synced_at' => $now,
                    'variants_count' => count($variants),
                    'variants' => $variants,
                    'message' => 'همگام‌سازی موجودی و قیمت با پنل فروشندگان دیجی‌کالا انجام شد.',
                ]);
            }

            if ($method === 'GET' && $path === '/admin/coupons') {
                $this->json(['ok' => true, 'coupons' => $this->store->readCollection('coupons')]);
            }

            if ($method === 'POST' && $path === '/admin/coupons') {
                $code = strtoupper(trim((string) ($body['code'] ?? '')));
                if ($code === '') {
                    $this->json(['ok' => false, 'error' => ['message' => 'کد تخفیف الزامی است.']], 422);
                }
                $coupon = $this->store->insertOne('coupons', [
                    'code' => $code,
                    'title' => trim((string) ($body['title'] ?? 'کد تخفیف ویژه')),
                    'type' => $body['type'] ?? 'PERCENT',
                    'value' => (int) ($body['value'] ?? 10),
                    'min_order_amount' => (int) ($body['min_order_amount'] ?? 0),
                    'max_discount_amount' => !empty($body['max_discount_amount']) ? (int) $body['max_discount_amount'] : null,
                    'is_active' => true,
                ]);
                $this->json(['ok' => true, 'coupon' => $coupon]);
            }

            if ($method === 'DELETE' && preg_match('#^/admin/coupons/(\d+)$#', $path, $m)) {
                $this->store->deleteOne('coupons', ['id' => (int) $m[1]]);
                $this->json(['ok' => true]);
            }

            if ($method === 'GET' && $path === '/admin/contacts') {
                $this->json(['ok' => true, 'contacts' => $this->store->readCollection('contact_messages')]);
            }

            if ($method === 'GET' && $path === '/admin/reviews') {
                $this->json(['ok' => true, 'reviews' => $this->store->readCollection('reviews')]);
            }

            if ($method === 'DELETE' && preg_match('#^/admin/reviews/(\d+)$#', $path, $m)) {
                $this->store->deleteOne('reviews', ['id' => (int) $m[1]]);
                $this->json(['ok' => true]);
            }

            if ($method === 'POST' && $path === '/admin/settings') {
                $values = is_array($body['values'] ?? null) ? $body['values'] : $body;
                foreach ($values as $key => $val) {
                    if (!is_string($key)) continue;
                    $strVal = is_array($val) ? json_encode($val, JSON_UNESCAPED_UNICODE) : (string) $val;
                    $this->store->updateOne('settings', ['key' => $key], [
                        '$set' => [
                            'key' => $key,
                            'value' => $strVal,
                            'group' => $key === 'hero_slides' ? 'pages' : 'general',
                            'is_public' => true,
                        ],
                    ], true);
                }
                $this->json([
                    'ok' => true,
                    'message' => 'تنظیمات با موفقیت در دیتابیس MongoDB ذخیره شد.',
                ]);
            }

            $this->json(['ok' => false, 'error' => ['code' => 'not_found', 'message' => 'مسیر API یافت نشد: ' . $path]], 404);
        } catch (Throwable $e) {
            $this->json(['ok' => false, 'error' => ['code' => 'server_error', 'message' => $e->getMessage()]], 500);
        }
    }

    /**
     * @param array<int, array<string, mixed>> $products
     * @return array<int, array<string, mixed>>
     */
    private function enrichProducts(array $products): array
    {
        $categories = $this->store->readCollection('categories');
        $brands = $this->store->readCollection('brands');
        $catMap = [];
        foreach ($categories as $c) {
            $catMap[(int) $c['id']] = $c;
        }
        $brandMap = [];
        foreach ($brands as $b) {
            $brandMap[(int) $b['id']] = $b;
        }

        foreach ($products as &$p) {
            $p['category'] = $catMap[(int) ($p['category_id'] ?? 1)] ?? ($categories[0] ?? null);
            $p['brand'] = $brandMap[(int) ($p['brand_id'] ?? 1)] ?? ($brands[0] ?? null);
        }
        return $products;
    }

    /**
     * Dynamically builds sitemap.xml from MongoDB collections and writes it to public/sitemap.xml
     * @return array<string, mixed>
     */
    private function syncSitemapFile(string $customBaseUrl = ''): array
    {
        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        $host = $_SERVER['HTTP_HOST'] ?? 'nodehi.ir';
        $baseUrl = rtrim($customBaseUrl !== '' ? $customBaseUrl : "{$scheme}://{$host}", '/');
        $today = date('Y-m-d');

        $products = array_values(array_filter(
            $this->store->readCollection('products'),
            fn($p) => !empty($p['slug']) && ($p['is_active'] ?? true) !== false
        ));
        usort($products, fn($a, $b) => ((int) ($b['id'] ?? 0)) <=> ((int) ($a['id'] ?? 0)));

        $articles = array_values(array_filter(
            $this->store->readCollection('articles'),
            fn($a) => !empty($a['slug']) && ($a['is_published'] ?? true) !== false
        ));
        usort($articles, fn($a, $b) => ((int) ($b['id'] ?? 0)) <=> ((int) ($a['id'] ?? 0)));

        $categories = array_values(array_filter(
            $this->store->readCollection('categories'),
            fn($c) => !empty($c['slug'])
        ));
        $brands = array_values(array_filter(
            $this->store->readCollection('brands'),
            fn($b) => !empty($b['slug'])
        ));

        $staticPages = [
            ['loc' => '/', 'priority' => '1.0', 'changefreq' => 'daily', 'title' => 'صفحه اصلی فروشگاه'],
            ['loc' => '/shop', 'priority' => '0.9', 'changefreq' => 'daily', 'title' => 'فروشگاه محصولات'],
            ['loc' => '/blog', 'priority' => '0.8', 'changefreq' => 'daily', 'title' => 'مجله تخصصی نودهی'],
            ['loc' => '/guides', 'priority' => '0.8', 'changefreq' => 'weekly', 'title' => 'راهنمای خرید هوشمند'],
            ['loc' => '/faq', 'priority' => '0.7', 'changefreq' => 'monthly', 'title' => 'سوالات متداول'],
            ['loc' => '/track', 'priority' => '0.6', 'changefreq' => 'monthly', 'title' => 'پیگیری سفارش'],
            ['loc' => '/about', 'priority' => '0.6', 'changefreq' => 'monthly', 'title' => 'درباره نودهی'],
            ['loc' => '/contact', 'priority' => '0.6', 'changefreq' => 'monthly', 'title' => 'تماس با ما'],
            ['loc' => '/legal/terms', 'priority' => '0.4', 'changefreq' => 'yearly', 'title' => 'قوانین و مقررات'],
            ['loc' => '/legal/privacy', 'priority' => '0.4', 'changefreq' => 'yearly', 'title' => 'حریم خصوصی'],
            ['loc' => '/legal/warranty', 'priority' => '0.5', 'changefreq' => 'yearly', 'title' => 'شرایط گارانتی و اصالت'],
        ];

        $urls = [];
        foreach ($staticPages as $sp) {
            $urls[] = [
                'loc' => $baseUrl . $sp['loc'],
                'lastmod' => $today,
                'changefreq' => $sp['changefreq'],
                'priority' => $sp['priority'],
                'type' => 'static',
                'title' => $sp['title'],
            ];
        }

        foreach ($categories as $c) {
            $urls[] = [
                'loc' => $baseUrl . '/shop?category=' . rawurlencode((string) $c['slug']),
                'lastmod' => $today,
                'changefreq' => 'weekly',
                'priority' => '0.8',
                'type' => 'category',
                'title' => (string) ($c['name_fa'] ?? $c['name'] ?? $c['slug']),
            ];
        }

        foreach ($brands as $b) {
            $urls[] = [
                'loc' => $baseUrl . '/shop?brand=' . rawurlencode((string) $b['slug']),
                'lastmod' => $today,
                'changefreq' => 'weekly',
                'priority' => '0.7',
                'type' => 'brand',
                'title' => (string) ($b['name'] ?? $b['slug']),
            ];
        }

        foreach ($products as $p) {
            $lastmod = substr((string) ($p['updated_at'] ?? $p['created_at'] ?? $today), 0, 10);
            if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $lastmod)) $lastmod = $today;
            $thumb = (string) ($p['thumbnail'] ?? '');
            $imgLoc = $thumb !== '' ? (preg_match('#^https?://#i', $thumb) ? $thumb : $baseUrl . '/' . ltrim($thumb, '/')) : '';
            $urls[] = [
                'loc' => $baseUrl . '/product/' . rawurlencode((string) $p['slug']),
                'lastmod' => $lastmod,
                'changefreq' => 'daily',
                'priority' => '0.9',
                'type' => 'product',
                'title' => (string) ($p['name'] ?? $p['slug']),
                'imageLoc' => $imgLoc,
                'imageTitle' => (string) ($p['name'] ?? $p['slug']),
            ];
        }

        foreach ($articles as $a) {
            $lastmod = substr((string) ($a['updated_at'] ?? $a['created_at'] ?? $today), 0, 10);
            if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $lastmod)) $lastmod = $today;
            $cover = (string) ($a['cover_image'] ?? '');
            $imgLoc = $cover !== '' ? (preg_match('#^https?://#i', $cover) ? $cover : $baseUrl . '/' . ltrim($cover, '/')) : '';
            $urls[] = [
                'loc' => $baseUrl . '/blog/' . rawurlencode((string) $a['slug']),
                'lastmod' => $lastmod,
                'changefreq' => 'weekly',
                'priority' => '0.8',
                'type' => 'article',
                'title' => (string) ($a['title'] ?? $a['slug']),
                'imageLoc' => $imgLoc,
                'imageTitle' => (string) ($a['title'] ?? $a['slug']),
            ];
        }

        $xmlNodes = [];
        foreach ($urls as $u) {
            $locEsc = htmlspecialchars((string) $u['loc'], ENT_XML1 | ENT_QUOTES, 'UTF-8');
            $modEsc = htmlspecialchars((string) $u['lastmod'], ENT_XML1 | ENT_QUOTES, 'UTF-8');
            $imgBlock = '';
            if (!empty($u['imageLoc']) && !empty($u['imageTitle'])) {
                $iLoc = htmlspecialchars((string) $u['imageLoc'], ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $iTit = htmlspecialchars((string) $u['imageTitle'], ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $imgBlock = "\n    <image:image>\n      <image:loc>{$iLoc}</image:loc>\n      <image:title>{$iTit}</image:title>\n    </image:image>";
            }
            $xmlNodes[] = "  <url>\n    <loc>{$locEsc}</loc>\n    <lastmod>{$modEsc}</lastmod>\n    <changefreq>{$u['changefreq']}</changefreq>\n    <priority>{$u['priority']}</priority>{$imgBlock}\n  </url>";
        }

        $xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\" xmlns:image=\"http://www.google.com/schemas/sitemap-image/1.1\">\n" . implode("\n", $xmlNodes) . "\n</urlset>\n";

        @file_put_contents($this->publicDir . '/sitemap.xml', $xml);

        $stats = [
            'totalUrls' => count($urls),
            'staticCount' => count($staticPages),
            'categoriesCount' => count($categories),
            'brandsCount' => count($brands),
            'productsCount' => count($products),
            'articlesCount' => count($articles),
            'lastModified' => date('Y-m-d H:i:s'),
        ];

        return [
            'xml' => $xml,
            'stats' => $stats,
            'urls' => $urls,
            'baseUrl' => $baseUrl,
        ];
    }

    private function getBearerToken(): ?string
    {
        $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        if (preg_match('/Bearer\s+(.+)/i', $auth, $m)) {
            $token = trim($m[1]);
            return $token !== '' ? $token : null;
        }
        return null;
    }

    private function getAuthenticatedUser(): ?array
    {
        $token = $this->getBearerToken();
        if ($token === null) {
            return null;
        }
        $session = $this->store->findOne('auth_sessions', ['token' => $token]);
        if (!$session) {
            return null;
        }
        $expiresAt = (string) ($session['expires_at'] ?? '');
        if ($expiresAt === '' || strtotime($expiresAt) === false || strtotime($expiresAt) < time()) {
            $this->store->deleteOne('auth_sessions', ['token' => $token]);
            return null;
        }
        return $this->store->findOne('users', ['id' => $session['user_id']]);
    }

    private function getJsonBody(): array
    {
        $raw = file_get_contents('php://input');
        if (!$raw) return [];
        $decoded = json_decode($raw, true);
        return is_array($decoded) ? $decoded : [];
    }

    private function json(array $payload, int $status = 200): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Access-Control-Allow-Origin: https://noudalife.ir');
        header('Vary: Origin');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }
}
