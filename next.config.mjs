import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.js');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone on your own server, default output on Vercel
  output: process.env.VERCEL ? undefined : 'standalone',

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'old.farajahan.com',
      },
    ],
  },

  async redirects() {
    return [
      { source: '/contact-us', destination: '/fa/contact', permanent: true },
      { source: '/contact', destination: '/fa/contact', permanent: true },
      { source: '/about', destination: '/fa/about', permanent: true },
      { source: '/shop', destination: '/fa/shop', permanent: true },
      { source: '/product/:slug', destination: '/fa/product/:slug', permanent: true },
      
      // آدرس‌های قدیمی فروشگاه وردپرس
      { source: '/product-category/business', destination: '/fa/shop/business', permanent: true },
      { source: '/product-category/abmive', destination: '/fa/shop2/abmive', permanent: true },
      { source: '/store', destination: '/fa/shop', permanent: true },
      { source: '/farajahan-shop', destination: '/fa/shop', permanent: true },

      // سوالات متداول (شکل فارسی و شکل کدگذاری‌شده)
      { source: '/سوالات-متداول-درباره-قهوه', destination: '/fa#faq', permanent: true },
      {
        source: '/%D8%B3%D9%88%D8%A7%D9%84%D8%A7%D8%AA-%D9%85%D8%AA%D8%AF%D8%A7%D9%88%D9%84-%D8%AF%D8%B1%D8%A8%D8%A7%D8%B1%D9%87-%D9%82%D9%87%D9%88%D9%87',
        destination: '/fa#faq',
        permanent: true,
      },

      // درخواست نمایندگی
      { source: '/درخواست-نمایندگی', destination: '/fa/contact', permanent: true },
      {
        source: '/%D8%AF%D8%B1%D8%AE%D9%88%D8%A7%D8%B3%D8%AA-%D9%86%D9%85%D8%A7%DB%8C%D9%86%D8%AF%DA%AF%DB%8C',
        destination: '/fa/contact',
        permanent: true,
      },

      // مقاله تاریخچه چای ماسالا
      {
        source: '/تاریخچه-پیدایش-چای-ماسالا-یک-نوشیدنی-ب',
        destination: '/fa/shop2/powder-products',
        permanent: true,
      },
      {
        source: '/%D8%AA%D8%A7%D8%B1%DB%8C%D8%AE%DA%86%D9%87-%D9%BE%DB%8C%D8%AF%D8%A7%DB%8C%D8%B4-%DA%86%D8%A7%DB%8C-%D9%85%D8%A7%D8%B3%D8%A7%D9%84%D8%A7-%DB%8C%DA%A9-%D9%86%D9%88%D8%B4%DB%8C%D8%AF%D9%86%DB%8C-%D8%A8',
        destination: '/fa/shop2/powder-products',
        permanent: true,
      },
    ];
  },
  staticPageGenerationTimeout: 180,

  experimental: {
    cpus: 1,
    staticGenerationMaxConcurrency: 2,
  },
};

export default withNextIntl(nextConfig);