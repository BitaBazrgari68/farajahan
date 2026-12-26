import { notFound } from "next/navigation";
import { getProductCategoryBySlug } from "@/lib/wordpress/categories";
import { getProducts } from "@/lib/wordpress/products";
import { mapWooProduct } from "@/lib/wordpress/mappers";
import ProductCard from "@/components/shop/ProductCard";
import { getTranslations } from "next-intl/server";
import { setRequestLocale } from "next-intl/server";
import { getShopSeo } from "@/data/shopSeo";
import { buildAlternates, buildBreadcrumb } from "@/lib/seo";
import CoffeeFinderLink from "@/components/coffee-finder/CoffeeFinderLink";
import Link from "next/link";
import { PHONE_NUMBER } from "@/lib/phoneOrder";
export const revalidate = 60;

export function generateStaticParams() {
    const categories = ["coffee", "powder-products", "250g", "abmive"];

    return ["fa", "en"].flatMap((locale) =>
        categories.map((category) => ({ locale, category }))
    );
}

export async function generateMetadata({ params }) {
    const { locale, category } = await params;
    const seo = getShopSeo("category", category, locale);

    if (!seo) return {};

    return {
        title: seo.title,
        description: seo.description,
        alternates: buildAlternates(locale, `/shop2/${category}`),
        openGraph: {
            type: "website",
            title: seo.title,
            description: seo.description,
            url: `/${locale}/shop2/${category}`,
            siteName: locale === "fa" ? "فراجهان" : "Farajahan",
            locale: locale === "fa" ? "fa_IR" : "en_US",
            images: ["/images/hero/farajahan2.png"],
        },
    };
}

export default async function CategoryPage({ params }) {
    const { locale, category } = await params;
    setRequestLocale(locale);
    // ---------------------------------------------
    // 1. پیدا کردن دسته‌بندی از WooCommerce
    // ---------------------------------------------

    const productCategory =
        await getProductCategoryBySlug(category, locale);

    if (!productCategory) {
        notFound();
    }
    const seo = getShopSeo("category", category, locale);
    const heading = seo?.title.split(" - ")[0] || productCategory.name;

    // ---------------------------------------------
    // 2. دریافت محصولات این دسته
    // ---------------------------------------------

    const rawProducts = await getProducts({
        category: productCategory.id,
        perPage: 100,
        locale,
    });
    // دسته‌ای که محصول دارد نباید با لیست خالی ساخته و ذخیره شود
    if (rawProducts.length === 0 && productCategory.count > 0) {
        throw new Error(
            `Empty product list for category "${category}" (${locale}), expected ${productCategory.count}`
        );
    }
    // ---------------------------------------------
    // 3. تبدیل محصولات WooCommerce
    // ---------------------------------------------

    const products = rawProducts.map((product) =>
        mapWooProduct(product)
    );

    // ---------------------------------------------
    // 4. ترجمه‌های عمومی فروشگاه
    // ---------------------------------------------

    const shopT = await getTranslations({
        locale,
        namespace: "shop",
    });

    const isRTL =
        locale === "fa" || locale === "ar";

    // ---------------------------------------------
    // 5. نمایش صفحه
    // ---------------------------------------------

    return (
        <main
            dir={isRTL ? "rtl" : "ltr"}
            className="min-h-screen bg-background py-16"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

                {/* عنوان دسته */}
                <div className="mb-12">
                    <h1 className="font-sans text-3xl font-bold text-coffee-dark md:text-4xl">
                        {heading}
                    </h1>

                    {productCategory.description && (
                        <p className="mt-4 max-w-2xl font-sans leading-7 text-text-muted">
                            {productCategory.description}
                        </p>
                    )}
                </div>

                {/* محصولات */}
                {products.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                        {products.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                locale={locale}
                                currency={shopT(
                                    "product.currency"
                                )}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex min-h-[300px] items-center justify-center rounded-3xl bg-white px-6 text-center shadow-sm">
                        <p className="font-sans text-text-muted">
                            {locale === "fa"
                                ? "محصولی در این دسته‌بندی وجود ندارد."
                                : "No products found in this category."}
                        </p>
                    </div>
                )}
                {category === "coffee" && locale === "fa" && (
                    <section className="mt-16 max-w-3xl leading-8 text-text-muted">
                        <h2 className="text-2xl font-bold text-coffee-dark">
                            راهنمای خرید قهوه
                        </h2>
                        <p className="mt-4">
                            عربیکا معمولاً ملایم‌تر و معطرتر است. روبوستا طعم قوی‌تر و
                            تلخ‌تر و کافئین بیشتری دارد. اگر مطمئن نیستید، از یک ترکیب
                            متعادل شروع کنید.
                        </p>

                        <h3 className="mt-8 text-xl font-bold text-coffee-dark">
                            دانه کامل یا آسیاب‌شده؟
                        </h3>
                        <p className="mt-3">
                            اگر آسیاب دارید، دانه‌ی کامل بگیرید تا عطر قهوه بهتر بماند.
                            در غیر این صورت، آسیاب مناسب روش دم خود را انتخاب کنید؛ مثل
                            اسپرسو، موکاپات، فرنچ‌پرس یا V60. سفارش‌ها با پست و باربری
                            به سراسر ایران ارسال می‌شوند.
                        </p>

                        <CoffeeFinderLink
                            locale={locale}
                            className="mt-6 inline-block font-semibold text-gold-dark hover:underline"
                        >
                            نمی‌دانید کدام را بخرید؟ راهنمای انتخاب قهوه
                        </CoffeeFinderLink>
                    </section>
                )}
                {category === "powder-products" && locale === "fa" && (
                    <section className="mt-16 max-w-3xl leading-8 text-text-muted">
                        <h2 className="text-2xl font-bold text-coffee-dark">
                            راهنمای خرید محصولات پودری
                        </h2>
                        <p className="mt-4">
                            کاپوچینو، ماسالا، شکلات داغ و کافی میکس فراجهان برای
                            مصرف خانگی و کافه مناسب‌اند. برای امتحان طعم‌ها از بسته‌ی
                            کوچک شروع کنید و برای مصرف بیشتر، بسته‌ی بزرگ‌تر بگیرید.
                        </p>
                        <Link
                            href={`/${locale}/shop2/250g`}
                            className="mt-6 inline-block font-semibold text-gold-dark hover:underline"
                        >
                            مشاهده محصولات ۲۵۰ گرمی
                        </Link>
                    </section>
                )}
                {category === "250g" && locale === "fa" && (
                    <section className="mt-16 max-w-3xl leading-8 text-text-muted">
                        <h2 className="text-2xl font-bold text-coffee-dark">
                            چرا بسته‌ی ۲۵۰ گرمی؟
                        </h2>
                        <p className="mt-4">
                            قوطی‌های ۲۵۰ گرمی کاپوچینو، ماسالا، شکلات داغ و چای کرک
                            برای مصرف خانگی و امتحان طعم‌های مختلف مناسب‌اند. جای کمی
                            می‌گیرند و می‌توانید پیش از خرید بسته‌ی بزرگ‌تر، طعم دلخواهتان
                            را پیدا کنید.
                        </p>
                        <Link
                            href={`/${locale}/shop2/powder-products`}
                            className="mt-6 inline-block font-semibold text-gold-dark hover:underline"
                        >
                            مشاهده همه محصولات پودری
                        </Link>
                    </section>
                )}
                {category === "abmive" && locale === "fa" && (
                    <section className="mt-16 max-w-3xl leading-8 text-text-muted">
                        <h2 className="text-2xl font-bold text-coffee-dark">
                            سفارش نوشیدنی میوه‌ای
                        </h2>
                        <p className="mt-4">
                            نوشیدنی‌های میوه‌ای فراجهان با طعم آلبالو، انبه، پرتقال،
                            آناناس و انار عرضه می‌شوند. سفارش این محصولات فقط تلفنی است.
                        </p>
                        <a
                            href={`tel:${PHONE_NUMBER}`}
                            className="mt-6 inline-block rounded-2xl bg-coffee-dark px-6 py-3 font-bold text-white"
                        >
                            تماس برای سفارش: <bdi dir="ltr">{PHONE_NUMBER}</bdi>
                        </a>
                    </section>
                )}
            </div>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(
                        buildBreadcrumb(locale, [
                            { name: locale === "fa" ? "خانه" : "Home", path: "" },
                            { name: locale === "fa" ? "فروشگاه" : "Shop", path: "/shop" },
                            { name: heading, path: `/shop2/${category}` },
                        ])
                    ),
                }}
            />
        </main>
    );
}