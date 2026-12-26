import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import ProductCard from "@/components/shop/ProductCard";
import {
  getProductCategories,
  getProductCategoryBySlug,
} from '@/lib/wordpress/categories';

import { getProducts } from '@/lib/wordpress/products';

import { mapWooProduct } from '@/lib/wordpress/mappers';
import { setRequestLocale } from 'next-intl/server';
import { getShopSeo } from '@/data/shopSeo';
import { buildAlternates, buildBreadcrumb } from '@/lib/seo';
import CoffeeFinderLink from '@/components/coffee-finder/CoffeeFinderLink';
const validAudiences = ['home', 'cafe', 'business'];
export const revalidate = 60;

export function generateStaticParams() {
  return ['fa', 'en'].flatMap((locale) =>
    validAudiences.map((audience) => ({ locale, audience }))
  );
}

export async function generateMetadata({ params }) {
  const { locale, audience } = await params;
  const seo = getShopSeo('audience', audience, locale);

  if (!seo) return {};

  return {
    title: seo.title,
    description: seo.description,
    alternates: buildAlternates(locale, `/shop/${audience}`),
    openGraph: {
      type: 'website',
      title: seo.title,
      description: seo.description,
      url: `/${locale}/shop/${audience}`,
      siteName: locale === 'fa' ? 'فراجهان' : 'Farajahan',
      locale: locale === 'fa' ? 'fa_IR' : 'en_US',
      images: ['/images/hero/farajahan2.png'],
    },
  };
}
/**
 * دسته‌های مخاطب بخشی از ساختار ثابت سایت هستند.
 *
 * دسته‌های محصول را اینجا تعریف نمی‌کنیم.
 * دسته‌های محصول مستقیماً از WooCommerce دریافت می‌شوند.
 */
const audienceSlugs = [
  'home',
  'cafe',
  'business',
  'for-the-home',
  'for-the-cafe',
  'for-business',
];

export default async function AudiencePage({ params }) {
  const { locale, audience } = await params;
  setRequestLocale(locale);
  // --------------------------------------------------
  // 1. بررسی مخاطب
  // --------------------------------------------------

  if (!validAudiences.includes(audience)) {
    notFound();
  }

  // --------------------------------------------------
  // 2. پیدا کردن دسته مخاطب
  // --------------------------------------------------

  const audienceCategory =
    await getProductCategoryBySlug(
      audience,
      locale
    );

  if (!audienceCategory) {
    notFound();
  }

  // --------------------------------------------------
  // 3. ترجمه‌های صفحه
  // --------------------------------------------------

  const t = await getTranslations({
    locale,
    namespace: `audienceCategories.${audience}`,
  });

  const shopT = await getTranslations({
    locale,
    namespace: 'shop',
  });

  const heading =
    getShopSeo('audience', audience, locale)?.title.split(' - ')[0] || t('title');
  // --------------------------------------------------
  // 4. دریافت تمام محصولات این مخاطب
  //
  // این لیست مرجع ماست.
  // هر محصولی که در دسته‌های دیگر قرار می‌گیرد
  // باید ابتدا در این لیست وجود داشته باشد.
  // --------------------------------------------------

  const audienceProducts = await getProducts({
    category: audienceCategory.id,
    perPage: 100,
    locale,
  });
  if (audienceProducts.length === 0 && audienceCategory.count > 0) {
    throw new Error(
      `Empty product list for audience "${audience}" (${locale}), expected ${audienceCategory.count}`
    );
  }
  const mappedAudienceProducts =
    audienceProducts.map(mapWooProduct);

  // برای جستجوی سریع‌تر محصولات مخاطب
  const audienceProductIds = new Set(
    mappedAudienceProducts.map(
      (product) => product.id
    )
  );

  // --------------------------------------------------
  // 5. دریافت تمام دسته‌های محصولات از WooCommerce
  //
  // اینجا دیگر هیچ دسته‌ای را hard-code نمی‌کنیم.
  // اگر فردا دسته جدیدی در WooCommerce ساخته شود،
  // در این لیست قرار می‌گیرد.
  // --------------------------------------------------

  const allCategories =
    await getProductCategories(locale);

  // --------------------------------------------------
  // 6. حذف دسته‌های مخاطب
  //
  // مثلاً در صفحه /shop/cafe نمی‌خواهیم
  // خود "For the café" به عنوان یک گروه محصول
  // دوباره نمایش داده شود.
  // --------------------------------------------------

  const productCategories =
    allCategories.filter(
      (category) =>
        !audienceSlugs.includes(category.slug) &&
        category.id !== audienceCategory.id
    );

  // --------------------------------------------------
  // 7. دریافت محصولات هر دسته
  //
  // هیچ slug یا دسته‌ای اینجا به صورت دستی تعریف نشده.
  // بنابراین دسته‌های جدید WooCommerce نیز خودکار
  // وارد این فرآیند می‌شوند.
  // --------------------------------------------------

  const productGroups = await Promise.all(
    productCategories.map(async (category) => {
      const categoryProducts =
        await getProducts({
          category: category.id,
          perPage: 100,
          locale,
        });
      if (categoryProducts.length === 0 && category.count > 0) {
        throw new Error(
          `Empty product list for category "${category.slug}" on audience "${audience}" (${locale}), expected ${category.count}`
        );
      }
      const mappedCategoryProducts =
        categoryProducts.map(mapWooProduct);

      // فقط محصولاتی که هم:
      //
      // 1. در دسته فعلی هستند
      // 2. در دسته مخاطب صفحه هستند
      //
      const products =
        mappedCategoryProducts.filter(
          (product) =>
            audienceProductIds.has(product.id)
        );

      return {
        category,
        products,
      };
    })
  );

  // --------------------------------------------------
  // 8. فقط دسته‌هایی را نمایش بده که محصول دارند
  // --------------------------------------------------

  const validProductGroups =
    productGroups.filter(
      (group) =>
        group.products.length > 0
    );

  // --------------------------------------------------
  // 9. نمایش صفحه
  // --------------------------------------------------

  return (
    <main className="min-h-screen bg-background py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* عنوان صفحه */}
        <div className="mb-12">
          <h1 className="font-sans text-3xl font-bold text-coffee-dark md:text-4xl">
            {heading}
          </h1>

          <p className="mt-4 font-sans text-text-muted">
            {t('description')}
          </p>
        </div>

        {/* گروه‌های محصولات */}
        <div className="space-y-16">

          {validProductGroups.map((group) => (
            <section
              key={group.category.id}
            >

              {/* عنوان دسته */}
              <div className="mb-6">
                <h2 className="font-sans text-2xl font-bold text-coffee-dark">
                  {group.category.name}
                </h2>
              </div>


              {/* کارت محصولات */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">

                {group.products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    locale={locale}
                    currency={shopT('product.currency')}
                  />
                ))}

              </div>

            </section>
          ))}

        </div>
        {audience === 'home' && locale === 'fa' && (
          <section className="mt-16 max-w-3xl leading-8 text-text-muted">
            <h2 className="text-2xl font-bold text-coffee-dark">
              چه قهوه‌ای برای خانه بخریم؟
            </h2>
            <p className="mt-4">
              انتخاب قهوه‌ی خانگی به روش دم شما بستگی دارد. برای اسپرسو،
              موکاپات، فرنچ‌پرس یا دم‌آوری دستی، آسیاب متناسب انتخاب کنید.
              اگر آسیاب دارید، دانه‌ی کامل عطر قهوه را بهتر نگه می‌دارد.
            </p>
            <div className="mt-6 flex flex-wrap gap-6 font-semibold text-gold-dark">
              <Link href={`/${locale}/shop2/coffee`} className="hover:underline">
                مشاهده قهوه‌ها
              </Link>
              <CoffeeFinderLink locale={locale} className="hover:underline">
                راهنمای انتخاب قهوه
              </CoffeeFinderLink>
            </div>
          </section>
        )}

        {audience === 'cafe' && locale === 'fa' && (
          <section className="mt-16 max-w-3xl leading-8 text-text-muted">
            <h2 className="text-2xl font-bold text-coffee-dark">
              انتخاب قهوه برای کافه
            </h2>
            <p className="mt-4">
              انتخاب ترکیب به منوی کافه و ذائقه‌ی مشتریان بستگی دارد. روبوستای
              بیشتر، طعم قوی‌تر و کرمای بیشتری می‌دهد و برای نوشیدنی‌های شیری
              مناسب است. عربیکای بیشتر، طعم ملایم‌تر و معطرتری دارد. حجم بسته را
              هم بر اساس مصرف ماهانه انتخاب کنید.
            </p>
            <div className="mt-6 flex flex-wrap gap-6 font-semibold text-gold-dark">
              <Link href={`/${locale}/contact`} className="hover:underline">
                تماس با تیم فروش
              </Link>
              <CoffeeFinderLink locale={locale} className="hover:underline">
                راهنمای انتخاب قهوه
              </CoffeeFinderLink>
            </div>
          </section>
        )}

        {audience === 'business' && locale === 'fa' && (
          <section className="mt-16 max-w-3xl leading-8 text-text-muted">
            <h2 className="text-2xl font-bold text-coffee-dark">
              خرید قهوه برای محل کار
            </h2>
            <p className="mt-4">
              برای انتخاب قهوه‌ی شرکت یا دفتر، تعداد مصرف‌کنندگان و دستگاه
              تهیه‌ی قهوه را در نظر بگیرید. برای دستگاه اسپرسو و دستگاه فیلتر،
              آسیاب متفاوتی لازم است. برای انتخاب ترکیب و حجم مناسب می‌توانید
              با تیم فروش مشورت کنید.
            </p>
            <div className="mt-6 flex flex-wrap gap-6 font-semibold text-gold-dark">
              <Link href={`/${locale}/contact`} className="hover:underline">
                تماس با تیم فروش
              </Link>
              <CoffeeFinderLink locale={locale} className="hover:underline">
                راهنمای انتخاب قهوه
              </CoffeeFinderLink>
            </div>
          </section>
        )}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildBreadcrumb(locale, [
              { name: locale === 'fa' ? 'خانه' : 'Home', path: '' },
              { name: locale === 'fa' ? 'فروشگاه' : 'Shop', path: '/shop' },
              { name: heading, path: `/shop/${audience}` },
            ])
          ),
        }}
      />
    </main>
  );
}