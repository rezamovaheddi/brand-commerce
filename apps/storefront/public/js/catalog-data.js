/* Dermavia v6 catalogue fixture data.
 * These are the same three sample records used by Home v6 Alpha.
 * No stock, clinical, certification, review or INCI facts are inferred.
 */
(() => {
  "use strict";
  const products = [
    {
      id: "elixir-gold", type: "serum", category: "serum",
      name: "اکسیر جوانساز سلولی", subtitle: "سرم نمونه • جزئیات در انتظار تأیید",
      volume: "۵۰ میلی‌لیتر", price: 2850000,
      description: "نمونه نمایشی محصول؛ نام نهایی، فرمولاسیون، فهرست ترکیبات و توضیحات کاربردی باید با پرونده رسمی همین محصول تطبیق داده شوند.",
      ingredients: ["ترکیب نمونه ۱", "ترکیب نمونه ۲", "ترکیب نمونه ۳"]
    },
    {
      id: "caviar-cream", type: "jar", category: "cream",
      name: "کرم مغذی بازسازنده خاویار", subtitle: "کرم مراقبت پوست • اطلاعات نمونه",
      volume: "۵۰ گرم", price: 2390000,
      description: "نمونه نمایشی محصول؛ بافت، فرمولاسیون، ترکیبات، روش مصرف و هرگونه ادعای عملکردی پس از تأیید مستندات درج می‌شوند.",
      ingredients: ["ترکیب نمونه ۱", "ترکیب نمونه ۲", "ترکیب نمونه ۳"]
    },
    {
      id: "lumina-essence", type: "pump", category: "essence",
      name: "اسانس پمپی درخشان‌کننده طلا", subtitle: "اسانس نمونه • جزئیات در انتظار تأیید",
      volume: "۶۰ میلی‌لیتر", price: 2150000,
      description: "نمونه نمایشی محصول؛ ترکیبات، غلظت مواد مؤثره، سازگاری پوستی و توضیحات عملکردی باید از منبع رسمی محصول تأیید شوند.",
      ingredients: ["ترکیب نمونه ۱", "ترکیب نمونه ۲", "ترکیب نمونه ۳"]
    }
  ];
  window.DermaviaCatalog = Object.freeze({
    products: Object.freeze(products.map((p) => Object.freeze(p))),
    get(id) { return products.find((p) => p.id === id) || null; }
  });
})();
