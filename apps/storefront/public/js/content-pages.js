(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const faDigits = "۰۱۲۳۴۵۶۷۸۹";
  const toFa = (value) => String(value).replace(/\d/g, d => faDigits[Number(d)]);
  const normalizeDigits = (value) => String(value ?? "").replace(/[۰-۹٠-٩]/g, d => {
    const i = faDigits.indexOf(d); return String(i >= 0 ? i : "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  });
  const showDialog = (dialog) => { if (dialog && !dialog.open && typeof dialog.showModal === "function") dialog.showModal(); };

  // MAGAZINE: editorial fixture content is informational and contains no clinical efficacy claims.
  const articles = [
    {id:"skin-barrier-basics",topic:"science",category:"علم پوست",title:"سد دفاعی پوست؛ از واژه تا شناخت روزمره",summary:"نگاهی عمومی به نقش سد پوستی، رطوبت و عواملی که می‌توانند تجربه پوست را تغییر دهند.",minutes:5,tone:"navy",glyph:"✧",products:["caviar-cream"],body:[
      ["شروع از یک مفهوم ساده", "سطح پوست فقط یک پوشش ظاهری نیست. لایه بیرونی پوست در کنار چربی‌های طبیعی و ساختار سلولی، بخشی از سد دفاعی بدن را شکل می‌دهد. این مطلب یک مرور عمومی است و درباره وضعیت پوست هیچ فردی تشخیص ارائه نمی‌کند."],
      ["چه چیزهایی را ثبت کنیم؟", "احساس کشیدگی، خشکی، قرمزی یا تغییرات فصلی را در یک بازه زمانی یادداشت کنید. تغییر هم‌زمان چند محصول، شناسایی عامل احتمالی را دشوار می‌کند؛ در صورت واکنش شدید یا پایدار، ارزیابی متخصص سلامت اولویت دارد."],
      ["یک رویکرد محتاطانه", "به جای افزودن هم‌زمان چند محصول جدید، ترکیبات و دستور مصرف را از برچسب رسمی بخوانید و هر تغییر را با احتیاط انجام دهید. فهرست INCI و داده‌های ایمنی هر محصول باید از پرونده رسمی آن دریافت شود."]
    ]},
    {id:"build-simple-routine",topic:"routine",category:"راهنمای روتین",title:"چطور یک روتین ساده و قابل‌پیگیری بسازیم؟",summary:"یک چارچوب ساده برای ثبت مراحل، زمان استفاده و واکنش پوست؛ بدون وعده نتیجه یکسان برای همه.",minutes:4,tone:"warm",glyph:"◌",products:["elixir-gold","caviar-cream"],body:[
      ["کمتر، اما قابل‌پیگیری", "برای شروع، مراحل فعلی مراقبت را بنویسید و مشخص کنید هر محصول چه نقشی دارد. روتین پیچیده، اگر قابل‌پیگیری نباشد، ارزیابی تجربه شخصی را دشوار می‌کند."],
      ["ترتیب و دستور مصرف", "ترتیب و دفعات استفاده باید از برچسب و راهنمای رسمی هر محصول پیروی کند. از تعمیم یک روش مصرف به همه فرمولاسیون‌ها خودداری کنید."],
      ["ثبت تغییرات", "زمان شروع، دفعات استفاده و هر واکنش قابل‌توجه را ثبت کنید. در صورت بروز حساسیت یا تحریک، استفاده را متوقف و در صورت نیاز با متخصص مشورت کنید."]
    ]},
    {id:"read-inci",topic:"ingredients",category:"ترکیبات",title:"خواندن فهرست INCI بدون گم‌شدن در نام‌ها",summary:"INCI چیست، چرا نام علمی اهمیت دارد و هنگام بررسی ترکیبات به چه مواردی باید دقت کرد؟",minutes:6,tone:"lilac",glyph:"⌘",products:["elixir-gold"],body:[
      ["INCI چه چیزی را نشان می‌دهد؟", "INCI سامانه نام‌گذاری بین‌المللی برای درج نام مواد آرایشی و بهداشتی است. این فهرست به شناسایی نام مواد کمک می‌کند، اما به‌تنهایی اثربخشی، غلظت دقیق یا سازگاری محصول با یک فرد را ثابت نمی‌کند."],
      ["نام ماده را با ادعای محصول یکی نکنید", "وجود نام یک ماده در فهرست، به‌تنهایی به معنی نتیجه بالینی خاص نیست. غلظت، فرمول نهایی، روش آزمون و شواهد پشتیبان باید جداگانه بررسی شوند."],
      ["اطلاعاتی که باید در PDP ببینید", "نام INCI، نقش اعلام‌شده، هشدارهای رسمی، اطلاعات سازنده و روش مصرف باید دقیق و با مدارک محصول هماهنگ باشند. در این نسخه داده‌های ترکیبی نمونه‌اند و برای تصمیم خرید قابل استناد نیستند."]
    ]},
    {id:"patch-test-awareness",topic:"science",category:"علم پوست",title:"آزمون موضعی؛ یک ملاحظه احتیاطی، نه تضمین ایمنی",summary:"چرا بررسی راهنمای رسمی و توجه به واکنش پوست اهمیت دارد و محدودیت آزمون خانگی چیست.",minutes:4,tone:"warm",glyph:"◇",products:[],body:[
      ["یک آزمون ساده همه‌چیز را پیش‌بینی نمی‌کند", "آزمون موضعی خانگی جایگزین تست ایمنی رسمی، ارزیابی متخصص یا توصیه پزشکی نیست. واکنش‌ها می‌توانند به فرمولاسیون، شرایط فرد و نحوه استفاده وابسته باشند."],
      ["به راهنمای محصول رجوع کنید", "محل و مدت آزمون، دفعات مصرف و هشدارها را تنها از راهنمای رسمی همان محصول دریافت کنید. یک دستور عمومی را نمی‌توان برای تمام مواد یا محصولات معتبر دانست."],
      ["در صورت واکنش", "در صورت بروز واکنش، مصرف را متوقف کنید و برای علائم شدید یا ماندگار به متخصص سلامت مراجعه کنید. این مطلب تشخیص یا درمان ارائه نمی‌کند."]
    ]},
    {id:"ingredient-transparency",topic:"ingredients",category:"ترکیبات",title:"شفافیت ترکیبات یعنی چه اطلاعاتی باید منتشر شود؟",summary:"از نام ماده تا منبع ادعا؛ چک‌لیستی برای صفحه محصولی که به اعتماد کمک می‌کند.",minutes:5,tone:"navy",glyph:"✦",products:["lumina-essence"],body:[
      ["فهرست مواد کافی نیست", "کاربر برای ارزیابی محصول به نام رسمی مواد، نقش اعلام‌شده، محدودیت‌ها، هشدارها و دستور مصرف نیاز دارد. اطلاعات باید به همان SKU و فرمولاسیون متصل باشد."],
      ["ادعا باید قابل ردیابی باشد", "هر ادعای بالینی باید روش آزمون، تعداد نمونه، بازه زمانی، معیار سنجش و منبع گزارش را روشن کند. بدون این داده‌ها، عدد یا وعده عملکردی نباید منتشر شود."],
      ["مستندات در کنار تجربه", "تجربه بصری و محتوای تحریریه‌ای می‌تواند به فهم کمک کند؛ اما جایگزین داده تأییدشده، گواهی یا اطلاعات ایمنی نیست."]
    ]},
    {id:"morning-evening",topic:"routine",category:"راهنمای روتین",title:"ثبت روتین صبح و شب در یک دفترچه شخصی",summary:"یک الگوی ساده برای جداکردن مراحل روزانه و بررسی تغییرات در طول زمان.",minutes:3,tone:"lilac",glyph:"☼",products:["caviar-cream","lumina-essence"],body:[
      ["روتین را به زبان خود بنویسید", "نام محصول، زمان استفاده و دستور روی بسته‌بندی را یادداشت کنید. اگر محصولی فقط برای زمان یا شرایط خاص طراحی شده است، همان راهنمای رسمی را دنبال کنید."],
      ["تغییر را آرام انجام دهید", "افزودن هم‌زمان چند محصول می‌تواند تشخیص عامل تغییر را دشوار کند. در مورد ترکیب مواد فعال، حساسیت یا شرایط خاص، از متخصص راهنمایی بگیرید."],
      ["هدف، مشاهده دقیق‌تر است", "این دفترچه برای منظم‌کردن تجربه شخصی است و به‌تنهایی نشان‌دهنده اثربخشی یا ایمنی محصول نیست."]
    ]}
  ];
  function appendText(parent, tag, text, className) { const el = document.createElement(tag); if (className) el.className = className; el.textContent = text; parent.append(el); return el; }
  function getProduct(id) { return window.DermaviaCatalog?.get(id) || null; }
  function renderShoppable(target, ids) {
    if (!target) return;
    target.replaceChildren();
    const products = (ids || []).map(getProduct).filter(Boolean);
    if (!products.length) { appendText(target,"p","برای این مطلب محصول مرتبط تأییدشده‌ای ثبت نشده است.","dv-editorial-disclaimer"); return; }
    products.forEach(p => {
      const card = document.createElement("article"); card.className = "dv-shoppable-card";
      appendText(card,"div","✧","dv-shoppable-art"); appendText(card,"strong",p.name);
      appendText(card,"span",`${p.volume} • قیمت نمونه، نیازمند تأیید`);
      const link = appendText(card,"a","مشاهده جزئیات محصول"); link.href = `product-detail.html?id=${encodeURIComponent(p.id)}`; link.className="dv-outline-btn";
      const add = appendText(card,"button","افزودن به سبد نمونه"); add.type="button"; add.dataset.cartAdd=p.id;
      target.append(card);
    });
  }
  function renderMagazine() {
    const grid = $("#magazineArticleGrid"); if (!grid) return;
    let active = "all";
    function render() {
      const list = articles.filter(a => active === "all" || a.topic === active);
      grid.replaceChildren();
      list.forEach((article, index) => {
        const card = document.createElement("article"); card.className="dv-article-card";
        const art = document.createElement("div"); art.className="dv-article-art"; art.dataset.tone=article.tone; art.setAttribute("aria-hidden","true"); appendText(art,"span",article.glyph,"dv-article-glyph");
        const body = document.createElement("div"); body.className="dv-article-card-body";
        const meta = appendText(body,"div",`${article.category} • ${toFa(article.minutes)} دقیقه مطالعه`,"dv-article-meta");
        const h = appendText(body,"h3",article.title); const p = appendText(body,"p",article.summary);
        const actions = document.createElement("div"); actions.className="dv-article-card-actions";
        const open = appendText(actions,"button","خواندن مقاله"); open.type="button"; open.dataset.openArticle=article.id;
        const link = appendText(actions,"a","محصولات مرتبط"); link.href=article.products.length ? `products.html` : "contact.html#contactForm";
        body.append(actions); card.append(art,body); grid.append(card);
      });
      const count = $("#magazineResultCount"); if(count) count.textContent=`${toFa(list.length)} مطلب در این موضوع`;
    }
    $$("[data-topic-filter]").forEach(btn => btn.addEventListener("click", () => {
      active=btn.dataset.topicFilter; $$("[data-topic-filter]").forEach(b=>{const on=b===btn;b.classList.toggle("is-active",on);b.setAttribute("aria-pressed",String(on));}); render();
    }));
    const dialog=$("#articleDialog");
    grid.addEventListener("click", event => {
      const btn=event.target.closest("[data-open-article]"); if(!btn) return;
      const article=articles.find(a=>a.id===btn.dataset.openArticle); if(!article) return;
      $("#articleDialogTitle").textContent=article.title; $("#articleDialogCategory").textContent=article.category.toUpperCase(); $("#articleDialogMeta").textContent=`${toFa(article.minutes)} دقیقه مطالعه • محتوای آموزشی`;
      const content=$("#articleDialogContent"); content.replaceChildren(); article.body.forEach(([heading,paragraph])=>{appendText(content,"h3",heading);appendText(content,"p",paragraph);});
      renderShoppable($("#articleDialogProductGrid"),article.products); $("#articleDialogProducts").hidden=!article.products.length; showDialog(dialog);
    });
    const heroProducts=$("#magazineProductLinks"); renderShoppable(heroProducts,["elixir-gold","caviar-cream","lumina-essence"]); render();
  }
  // Reading progress: disabled when the user requests reduced motion; the indicator itself is static.
  function initReadingProgress() {
    if (document.body.dataset.page !== "magazine") return;
    let bar=$("#readingProgress"); if(!bar){bar=document.createElement("div");bar.id="readingProgress";bar.className="dv-reading-progress";bar.setAttribute("aria-hidden","true");document.body.prepend(bar);}
    const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;const ratio=max>0?Math.min(1,Math.max(0,scrollY/max)):0;bar.style.transform=`scaleX(${ratio})`;};
    window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);update();
  }
  function renderAboutTimeline() {
    const config=[
      ["STAGE 01","شناخت مسئله و نیاز مصرف‌کننده","تعریف مخاطب، نیاز، محدوده کاربرد و معیارهای پذیرش. داده‌های پژوهش و تاریخ این مرحله باید از اسناد واقعی پروژه درج شوند."],
      ["STAGE 02","طراحی و ثبت فرمولاسیون","ثبت نسخه فرمول، مشخصات مواد اولیه، تأمین‌کننده، محدودیت‌ها و نسخه‌بندی؛ جزئیات محرمانه باید طبق سیاست دسترسی مدیریت شوند."],
      ["STAGE 03","ارزیابی و مستندسازی","ثبت آزمون‌های ایمنی و کیفیت با روش، تاریخ، نمونه و گزارش قابل ردیابی. هیچ نتیجه‌ای بدون گزارش معتبر نباید به متن بازاریابی تبدیل شود."],
      ["STAGE 04","بسته‌بندی و عرضه","تأیید مشخصات بسته‌بندی، برچسب، شماره بچ، اطلاعات اصالت، دستور مصرف و انطباق محتوای نهایی با پرونده محصول."]
    ];
    const buttons=$$("[data-timeline-step]"); if(!buttons.length) return;
    const activate=(index)=>{const item=config[index];buttons.forEach((b,i)=>{const on=i===index;b.classList.toggle("is-active",on);b.setAttribute("aria-pressed",String(on));});
      $("#timelineEyebrow").textContent=item[0];$("#timelineHeading").textContent=item[1];$("#timelineDescription").textContent=item[2];$("#timelineStatus").textContent="قالب پیشنهادی — منتظر تاریخ و مستندات رسمی";};
    buttons.forEach(b=>b.addEventListener("click",()=>activate(Number(b.dataset.timelineStep)||0)));activate(0);
  }
  function initContact() {
    const form=$("#contactForm"); if(!form) return;
    const fields={name:$("#contactName"),mobile:$("#contactMobile"),email:$("#contactEmail"),topic:$("#contactTopic"),message:$("#contactMessage")};
    const validators={
      name:v=>v.trim().length>=3?"":"نام و نام خانوادگی را کامل وارد کنید.",
      mobile:v=>{const n=normalizeDigits(v).replace(/[\s\-()]+/g,"");return /^(?:(?:\+|00)98|0)?9(?:0[0-5]|1[0-9]|2[0-3]|3[0-9]|41|9[0-9])\d{7}$/.test(n)?"":"شماره همراه معتبر ایران را وارد کنید.";},
      email:v=>!v.trim()||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())?"":"قالب ایمیل معتبر نیست.",
      topic:v=>v?"":"موضوع پیام را انتخاب کنید.",
      message:v=>v.trim().length>=15?"":"متن پیام باید دست‌کم ۱۵ نویسه باشد."
    };
    const showError=(key,validateNow=false)=>{const input=fields[key];if(!input)return true;const error=validators[key](input.value);const node=$(`#${input.id}Error`);if(node)node.textContent=error;if(validateNow||input.dataset.touched==="true")input.setAttribute("aria-invalid",String(Boolean(error)));return !error;};
    Object.entries(fields).forEach(([key,input])=>{if(!input)return;input.addEventListener("blur",()=>{input.dataset.touched="true";showError(key,true);});input.addEventListener("input",()=>{if(key==="message")$("#contactMessageCount").textContent=`${toFa(input.value.length)} / ۱۲۰۰`;if(input.dataset.touched==="true")showError(key,true);});});
    form.addEventListener("submit",event=>{event.preventDefault();const keys=Object.keys(fields);const ok=keys.map(k=>showError(k,true)).every(Boolean);const status=$("#contactFormStatus");if(!ok){status.hidden=false;status.textContent="برخی فیلدها نیاز به اصلاح دارند. پس از تکمیل، پیش‌نویس در همین مرورگر بررسی می‌شود.";fields[keys.find(k=>!showError(k,true))]?.focus();return;}
      // Privacy-first preview: deliberately do not persist or transmit any personal information.
      status.hidden=false;status.textContent="اعتبارسنجی پیش‌نویس در این مرورگر موفق بود؛ اما هیچ پیامی ارسال یا ذخیره نشد، زیرا سرویس پشتیبانی هنوز متصل نیست.";form.reset();$("#contactMessageCount").textContent="۰ / ۱۲۰۰";Object.values(fields).forEach(input=>{if(input){delete input.dataset.touched;input.setAttribute("aria-invalid","false");}});
    });
    const quizDialog=$("#consultationQuizDialog");$("#openConsultationQuiz")?.addEventListener("click",()=>showDialog(quizDialog));
    $("#consultationQuizForm")?.addEventListener("submit",event=>{event.preventDefault();const data=new FormData(event.currentTarget);const result=$("#consultQuizResult");const labels={dry:"خشک",oily:"چرب",combination:"مختلط",sensitive:"حساس",unknown:"نامشخص",hydration:"رطوبت و خشکی",texture:"بافت و ظاهر پوست",ingredients:"شناخت ترکیبات",other:"موضوع دیگر",yes:"بله",no:"خیر",unsure:"نامشخص",morning:"صبح",full:"صبح و شب", "not-sure":"نامشخص"};const skin=data.get("skin"),concern=data.get("concern"),sensitivity=data.get("sensitivity"),routine=data.get("routine");if(!skin||!concern||!sensitivity||!routine){result.hidden=false;result.textContent="برای نمایش خلاصه، به هر چهار پرسش پاسخ دهید.";return;}result.hidden=false;result.textContent=`خلاصه جهت گفت‌وگو: نوع پوست ${labels[skin]}؛ موضوع ${labels[concern]}؛ ملاحظه حساسیت ${labels[sensitivity]}؛ ترجیح ${labels[routine]}. این خلاصه تشخیص پزشکی یا توصیه محصول نیست و به جایی ارسال نمی‌شود.`;});
  }
  // Design tokens: parse group hierarchy and extract structured sRGB/hex colors.
  function collectColorTokens(node,path=[],out=[]) {
    if(!node||typeof node!=="object")return out;
    if(Object.prototype.hasOwnProperty.call(node,"$value")){
      const val=node.$value;if(val&&typeof val==="object"&&typeof val.hex==="string")out.push({name:path.join(" / "),hex:val.hex,space:val.colorSpace||"unknown"});return out;
    }
    for(const [key,value] of Object.entries(node)){if(!key.startsWith("$"))collectColorTokens(value,[...path,key],out);}return out;
  }
  function hexRgb(hex){const m=String(hex).match(/^#?([\da-f]{6})$/i);if(!m)return null;const n=parseInt(m[1],16);return[(n>>16)&255,(n>>8)&255,n&255];}
  function relativeLum(rgb){const c=rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});return .2126*c[0]+.7152*c[1]+.0722*c[2];}
  function wcagContrast(fg,bg){const a=hexRgb(fg),b=hexRgb(bg);if(!a||!b)return null;const L1=relativeLum(a),L2=relativeLum(b);return(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);}
  function apcaPreview(fg,bg){
    // Internal preview implementation only; use the licensed official apca-w3 package for conformance decisions.
    const tx=hexRgb(fg),bk=hexRgb(bg);if(!tx||!bk)return null;
    const Y=rgb=>{let c=rgb.map(v=>{v/=255;return v<.04045?v/12.92:((v+.055)/1.055)**2.4;});let y=.2126729*c[0]+.7151522*c[1]+.072175*c[2];if(y<.022)y+=Math.pow(.022-y,1.414);return y;};
    const t=Y(tx),b=Y(bk);if(Math.abs(b-t)<.0005)return 0;let sapc=b>t?(Math.pow(b,.56)-Math.pow(t,.57))*1.14:(Math.pow(b,.65)-Math.pow(t,.62))*1.14;if(Math.abs(sapc)<.1)return 0;return Math.round((sapc>0?sapc-.027:sapc+.027)*100)/1;
  }
  async function initDesignSystem(){
    if(document.body.dataset.page!=="design-system")return;
    const status=$("#tokenLoadStatus"),grid=$("#tokenColorGrid"),summary=$("#tokenSummary"),raw=$("#tokenStructurePreview");
    let tokens=null,resolver=null;
    try{
      const [t,r]=await Promise.all([fetch("docs/blueprint/dermavia-v6.tokens.json",{cache:"no-store"}),fetch("docs/blueprint/dermavia.resolver.json",{cache:"no-store"})]);
      if(!t.ok||!r.ok)throw new Error("فایل توکن یا Resolver قابل دریافت نیست.");tokens=await t.json();resolver=await r.json();
      const colors=collectColorTokens(tokens.color||tokens);const dimensions=collectColorTokens(tokens.dimension||{});status.dataset.state="ok";status.textContent=`فایل‌های JSON با موفقیت خوانده شدند؛ ${toFa(colors.length)} توکن رنگ دارای مقدار هگز و ${toFa(Object.keys(resolver.modifiers||{}).length)} modifier در Resolver پیدا شد.`;
      summary.textContent=`${toFa(colors.length)} رنگ ساختاریافته • نسخه Resolver ${resolver.version||"نامشخص"}`;grid.replaceChildren();colors.forEach(token=>{const card=document.createElement("article");card.className="dv-token-card";const swatch=document.createElement("span");swatch.className="dv-token-swatch";swatch.style.backgroundColor=token.hex;swatch.setAttribute("aria-label",`نمونه رنگ ${token.hex}`);const info=document.createElement("div");appendText(info,"strong",token.name);appendText(info,"code",token.hex);card.append(swatch,info);grid.append(card);});
      raw.textContent=JSON.stringify({tokenRoot:Object.keys(tokens),resolverModifiers:Object.keys(resolver.modifiers||{}),resolver},null,2).slice(0,12000);
    }catch(error){status.dataset.state="error";status.textContent=`بارگذاری خودکار ناموفق بود: ${error.message} برای خواندن فایل‌ها پروژه را از طریق HTTP محلی اجرا کنید.`;summary.textContent="توکن‌ها هنوز بارگذاری نشده‌اند.";grid.replaceChildren();appendText(grid,"p","اجرای file:// ممکن است fetch فایل‌های محلی را مسدود کند. از python -m http.server استفاده کنید.","dv-empty");}
    const surface=$("#dsSurface"),script=$("#dsScript"),preview=$("#dsPreview");
    surface?.addEventListener("change",()=>{preview.dataset.surface=surface.value;const titles={cosmic:"زیبایی در جزئیات معنا پیدا می‌کند.",parchment:"روایت آرام، خوانایی روشن.","high-contrast-dark":"کنتراست روشن در زمینه تاریک.","high-contrast-light":"وضوح مستقیم، بدون تزئین اضافی.","reduced-transparency":"سطح مات و قابل پیش‌بینی."};$("#dsPreviewTitle").textContent=titles[surface.value];});
    script?.addEventListener("change",()=>{preview.dataset.script=script.value;preview.dir=script.value==="fa"?"rtl":"ltr";$("#dsPreviewTitle").textContent=script.value==="fa"?"زیبایی در جزئیات معنا پیدا می‌کند.":"Clarity lives in every detail.";$("#dsPreviewText").textContent=script.value==="fa"?"پیش‌نمایش هم‌زمان رنگ، تایپوگرافی، سطح و سلسله‌مراتب متن در یک مؤلفه نمونه.":"A live preview of color, type, surface and hierarchy.";});
    const fg=$("#dsForeground"),bg=$("#dsBackground"),fgt=$("#dsForegroundHex"),bgt=$("#dsBackgroundHex"),size=$("#dsTextSize");
    const sync=(picker,text)=>{if(/^#[\da-f]{6}$/i.test(text.value))picker.value=text.value;};
    const calc=()=>{const f=fg.value,b=bg.value,ratio=wcagContrast(f,b),large=size.value==="large";$("#dsContrastSample").style.color=f;$("#dsContrastSample").style.backgroundColor=b;$("#dsContrastSample").style.fontSize=large?"1.2rem":".9rem";$("#dsWcagRatio").textContent=ratio?`${ratio.toFixed(2)}:1`:"—";const aa=large?3:4.5,aaa=large?4.5:7;$("#dsWcagStatus").textContent=ratio==null?"رنگ نامعتبر":ratio>=aaa?"AAA بر اساس نسبت WCAG":ratio>=aa?"AA؛ کمتر از AAA":"کمتر از AA";const lc=apcaPreview(f,b);$("#dsApcaValue").textContent=lc==null?"—":`${lc>0?"+":""}${lc.toFixed(1)} Lc`;$("#dsApcaStatus").textContent="برآورد داخلی؛ برای conformance از apca-w3 رسمی استفاده شود.";};
    fg?.addEventListener("input",()=>{fgt.value=fg.value.toUpperCase();calc();});bg?.addEventListener("input",()=>{bgt.value=bg.value.toUpperCase();calc();});fgt?.addEventListener("change",()=>{sync(fg,fgt);fgt.value=fg.value.toUpperCase();calc();});bgt?.addEventListener("change",()=>{sync(bg,bgt);bgt.value=bg.value.toUpperCase();calc();});size?.addEventListener("change",calc);calc();
  }
  function init(){if(document.body.dataset.page==="magazine"){renderMagazine();initReadingProgress();}if(document.body.dataset.page==="about")renderAboutTimeline();if(document.body.dataset.page==="contact")initContact();if(document.body.dataset.page==="design-system")initDesignSystem();}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
