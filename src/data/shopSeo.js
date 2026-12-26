// عنوان و توضیح صفحه‌های فروشگاه.
// عنوان: عبارت‌ها با « - » (خط تیره با فاصله) جدا می‌شوند؛ نام برند را title.template در layout.js اضافه می‌کند.

export const SHOP_SEO = {
    page: {
        shop: {
            fa: {
                title: 'فروشگاه اینترنتی قهوه - دانه و پودر قهوه',
                description:
                    'فروشگاه اینترنتی قهوه فراجهان؛ دانه قهوه تازه رست، قهوه آسیاب‌شده و محصولات پودری با ارسال به سراسر کشور با پست و باربری.',
            },
            en: {
                title: 'Online Coffee Store - Beans and Powder Products',
                description:
                    'Farajahan online coffee store: fresh roasted coffee beans, ground coffee and powder products, shipped across Iran by post and freight.',
            },
        },
    },

    audience: {
        home: {
            fa: {
                title: 'خرید قهوه برای خانه - دانه و قهوه آسیاب‌شده',
                description:
                    'قهوه مناسب مصرف خانگی با رست تازه؛ دانه و قهوه آسیاب‌شده در بسته‌بندی‌های ۲۵۰ گرمی و یک کیلویی، مناسب اسپرسو و دم‌آوری‌های دستی.',
            },
            en: {
                title: 'Buy Coffee for Home - Beans and Ground Coffee',
                description:
                    'Freshly roasted coffee for home use: beans and ground coffee in 250g and 1kg packs, suited to espresso and manual brewing.',
            },
        },
        cafe: {
            fa: {
                title: 'خرید قهوه برای کافه - ترکیب‌های مناسب اسپرسو',
                description:
                    'ترکیب‌های عربیکا و روبوستا برای کافه و کافه‌رستوران، مناسب اسپرسو و نوشیدنی‌های بر پایه شیر. برای هماهنگی خرید با تیم فروش تماس بگیرید.',
            },
            en: {
                title: 'Buy Coffee for Cafes - Espresso Blends',
                description:
                    'Arabica and Robusta blends for cafes and restaurants, suited to espresso and milk-based drinks. Call our sales team to arrange your purchase.',
            },
        },
        business: {
            fa: {
                title: 'خرید قهوه برای کسب‌وکار - سازمانی و عمده',
                description:
                    'قهوه برای سازمان‌ها و کسب‌وکارهایی با مصرف بالا؛ انتخاب ترکیب و حجم مناسب با راهنمایی تیم فروش فراجهان.',
            },
            en: {
                title: 'Buy Coffee for Business - Office and Wholesale',
                description:
                    'Coffee for organizations and businesses with high consumption: choose the right blend and volume with help from the Farajahan sales team.',
            },
        },
    },

    category: {
        coffee: {
            fa: {
                title: 'خرید قهوه - عربیکا و روبوستا تازه رست',
                description:
                    'خرید قهوه تازه رست فراجهان، دانه کامل یا آسیاب‌شده؛ ترکیب‌های عربیکا و روبوستا از ۵۰ تا ۱۰۰ درصد برای اسپرسو و دم‌آوری. ارسال به سراسر ایران.',
            },
            en: {
                title: 'Buy Coffee - Fresh Roasted Arabica and Robusta',
                description:
                    'Farajahan freshly roasted coffee, whole bean or ground: Arabica and Robusta blends from 50 to 100 percent, for espresso and manual brewing.',
            },
        },
        'powder-products': {
            fa: {
                title: 'خرید پودر کاپوچینو و ماسالا - محصولات پودری',
                description:
                    'کاپوچینو، ماسالا، شکلات داغ و کافی میکس فراجهان در بسته‌های ۲۵۰ گرمی، یک و دو کیلویی؛ مناسب کافه و مصرف خانگی.',
            },
            en: {
                title: 'Buy Cappuccino and Masala Powders - Powder Products',
                description:
                    'Farajahan cappuccino, masala, hot chocolate and coffee mix in 250g, 1kg and 2kg packs, for cafés and home use.',
            },
        },
        '250g': {
            fa: {
                title: 'خرید محصولات ۲۵۰ گرمی - قوطی کاپوچینو و ماسالا',
                description:
                    'قوطی‌های ۲۵۰ گرمی کاپوچینو، ماسالا، شکلات داغ و چای کرک؛ اندازه مناسب برای امتحان طعم‌ها و مصرف خانگی.',
            },
            en: {
                title: 'Buy 250g Products - Cappuccino and Masala Tins',
                description:
                    '250g tins of cappuccino, masala, hot chocolate and karak tea: a handy size for trying flavors and home use.',
            },
        },
        abmive: {
            fa: {
                title: 'سفارش تلفنی نوشیدنی میوه‌ای - آلبالو و انبه',
                description:
                    'نوشیدنی‌های میوه‌ای فراجهان با طعم آلبالو، انبه، پرتقال، آناناس و انار. سفارش این محصولات فقط تلفنی و با شماره 02191096656 انجام می‌شود.',
            },
            en: {
                title: 'Order Fruit Drinks by Phone - Sour Cherry and Mango',
                description:
                    'Farajahan fruit drinks in sour cherry, mango, orange, pineapple and pomegranate flavors. These products can be ordered by phone only: 02191096656.',
            },
        },
    },
};

export function getShopSeo(group, key, locale) {
    const entry = SHOP_SEO[group]?.[key];

    if (!entry) return null;

    return entry[locale] || entry.fa;
}