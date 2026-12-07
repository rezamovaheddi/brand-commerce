"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  Slider,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import CakeOutlinedIcon from "@mui/icons-material/CakeOutlined";
import CardGiftcardOutlinedIcon from "@mui/icons-material/CardGiftcardOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";
import Diversity1OutlinedIcon from "@mui/icons-material/Diversity1Outlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import FaceRetouchingNaturalOutlinedIcon from "@mui/icons-material/FaceRetouchingNaturalOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import RocketLaunchOutlinedIcon from "@mui/icons-material/RocketLaunchOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import { AnimatePresence, motion } from "framer-motion";
import MuiRtlThemeProvider from "../../components/theme/MuiRtlThemeProvider";
import {
  MotionFloatingOrb,
  MotionHoverCard,
  MotionNumberCounter,
  MotionSection,
  MotionStaggerGrid,
} from "../../components/motion/MotionPrimitives";
import { formatFaNumber, formatPriceMinor } from "../../lib/format";
import { getSavedCustomerPhone, setSavedCustomerPhone } from "../../lib/customer-prefs";
import {
  claimReferralCode,
  fetchCustomerReferralReport,
  fetchPublicLoyaltyRewards,
  fetchServerCustomerProfile,
  redeemLoyaltyToCoupon,
  saveServerCustomerProfile,
  type CouponHistoryOrderItem,
  type CustomerReferralReportDto,
  type LoyaltyRewardItem,
  type PromoCouponDto,
  type ServerCustomerProfile,
} from "../../lib/erp-client";

interface TierItem {
  id: string;
  name: string;
  englishName: string;
  range: string;
  minPoints: number;
  featured?: boolean;
  accentColor: string;
  borderColor: string;
  buttonBg: string;
  buttonColor: string;
  buttonLabel: string;
  coupon: string;
  icon: "diamond" | "gold" | "silver" | "bronze";
  perks: string[];
}

const TIERS: TierItem[] = [
  {
    id: "ETHEREAL_VIP",
    name: "عضو VIP اتریال",
    englishName: "ETHEREAL_VIP",
    range: "۲٬۰۰۰+ امتیاز",
    minPoints: 2000,
    featured: true,
    accentColor: "var(--dv-champagne, #C9A875)",
    borderColor: "transparent",
    buttonBg: "rgba(255, 255, 255, 0.20)",
    buttonColor: "var(--dv-canvas, #F9F7F4)",
    buttonLabel: "بالاترین سطح VIP",
    coupon: "DIAMOND20",
    icon: "diamond",
    perks: [
      "۲۰ امتیاز نقدی از هر خرید",
      "تست محصولات جدید به‌صورت رایگان",
      "دعوت به رویدادهای حضوری برند",
      "پشتیبانی اختصاصی ۲۴ ساعته",
    ],
  },
  {
    id: "GOLD",
    name: "عضو طلایی",
    englishName: "GOLD",
    range: "۱٬۰۰۰ تا ۱٬۹۹۹ امتیاز",
    minPoints: 1000,
    accentColor: "var(--dv-champagne, #C9A875)",
    borderColor: "var(--dv-champagne, #C9A875)",
    buttonBg: "var(--dv-champagne, #C9A875)",
    buttonColor: "var(--dv-plum-deep, #3D1F2D)",
    buttonLabel: "سطح طلایی",
    coupon: "DERMALIGHT10",
    icon: "gold",
    perks: [
      "تخفیف دائمی ۱۰٪ در هر خرید",
      "ارسال رایگان تمام سفارش‌ها",
      "هدیه تولد ویژه درماکلاب درمالایت",
      "مشاوره تخصصی رایگان پوست",
    ],
  },
  {
    id: "PEARL",
    name: "عضو مروارید",
    englishName: "PEARL",
    range: "۰ تا ۹۹۹ امتیاز",
    minPoints: 0,
    accentColor: "var(--dv-plum, #5C2E42)",
    borderColor: "var(--dv-hairline, #E8E2DC)",
    buttonBg: "var(--dv-surface, #F2EEE9)",
    buttonColor: "var(--dv-plum-deep, #3D1F2D)",
    buttonLabel: "سطح پایه",
    coupon: "PEARL5",
    icon: "silver",
    perks: [
      "۵ امتیاز نقدی در هر خرید",
      "هدیه خوش‌آمدگویی عضویت",
      "دسترسی به کمپین‌های تخفیف فصلی",
    ],
  },
];

const BENEFITS = [
  {
    title: "هدیه تولد",
    desc: "در روز تولدتان یک کد تخفیف ویژه و یک هدیه مراقبت از پوست از طرف ما دریافت می‌کنید.",
    icon: <CakeOutlinedIcon sx={{ fontSize: 22 }} />,
  },
  {
    title: "ارسال رایگان",
    desc: "اعضای سطوح طلایی و الماس از ارسال رایگان برای تمامی سفارش‌های خود در سراسر کشور بهره‌مند می‌شوند.",
    icon: <LocalShippingOutlinedIcon sx={{ fontSize: 22 }} />,
  },
  {
    title: "مشاوره اختصاصی",
    desc: "با دسترسی مستقیم به متخصصان پوست، روتین روزانه و درمانی متناسب با نوع پوست خود را بسازید.",
    icon: <SupportAgentOutlinedIcon sx={{ fontSize: 22 }} />,
  },
  {
    title: "دسترسی زودهنگام",
    desc: "اولین نفری باشید که از محصولات جدید، سری‌های محدود و تخفیف‌های فصلی پیش از اعلام عمومی مطلع می‌شوید.",
    icon: <RocketLaunchOutlinedIcon sx={{ fontSize: 22 }} />,
  },
];

interface DisplayReward {
  id: string;
  title: string;
  pointsCost: number;
  cta: string;
  visual: "serum" | "cream" | "consult" | "kit";
  tag: string;
  isServerReward?: boolean;
}

const DEFAULT_REWARDS: DisplayReward[] = [
  {
    id: "vitc-serum",
    title: "سرم ویتامین C روشن‌کننده",
    pointsCost: 1800,
    cta: "تبدیل امتیاز",
    visual: "serum",
    tag: "محصول ویژه",
  },
  {
    id: "discount-200k",
    title: "تخفیف ۲۰۰ هزار تومانی",
    pointsCost: 800,
    cta: "دریافت کد",
    visual: "cream",
    tag: "کد تخفیف",
  },
  {
    id: "skin-analysis",
    title: "یک جلسه آنالیز هوشمند پوست",
    pointsCost: 1200,
    cta: "رزرو نوبت",
    visual: "consult",
    tag: "مشاوره تخصصی",
  },
  {
    id: "bioderma-mini",
    title: "پک مینی‌سایز مراقبتی ویژه",
    pointsCost: 1500,
    cta: "تبدیل امتیاز",
    visual: "kit",
    tag: "هدیه اختصاصی",
  },
];

function mapServerReward(item: LoyaltyRewardItem): DisplayReward {
  const isConsult = item.rewardType === "CONSULTATION";
  const isCoupon = item.rewardType === "COUPON_PERCENT" || item.rewardType === "COUPON_FIXED";
  return {
    id: item.id,
    title: item.titleFa,
    pointsCost: item.pointsCost,
    cta: isConsult ? "رزرو نوبت" : isCoupon ? "دریافت کد" : "تبدیل امتیاز",
    visual: isConsult ? "consult" : item.rewardType === "COUPON_PERCENT" ? "cream" : item.rewardType === "PRODUCT_GIFT" ? "serum" : "kit",
    tag: isConsult ? "مشاوره تخصصی" : isCoupon ? "کد تخفیف" : "هدیه اختصاصی",
    isServerReward: true,
  };
}

function resolveTierId(tier: string | undefined, lifetimePoints: number): string {
  if (tier === "ETHEREAL_VIP" || tier === "GOLD" || tier === "PEARL") {
    return tier;
  }
  if (lifetimePoints >= 2000) return "ETHEREAL_VIP";
  if (lifetimePoints >= 1000) return "GOLD";
  return "PEARL";
}

const EARN_STEPS = [
  {
    title: "ثبت‌نام",
    subtitle: "۵۰ امتیاز خوش‌آمدگویی",
    icon: <PersonAddAlt1OutlinedIcon sx={{ fontSize: 24 }} />,
  },
  {
    title: "خرید محصولات",
    subtitle: "۱۰ امتیاز به ازای هر ۱۰۰ هزار تومان",
    icon: <ShoppingBagOutlinedIcon sx={{ fontSize: 24 }} />,
  },
  {
    title: "ثبت دیدگاه",
    subtitle: "۳۰ امتیاز برای هر نظر تاییدشده",
    icon: <RateReviewOutlinedIcon sx={{ fontSize: 24 }} />,
  },
  {
    title: "دعوت از دوستان",
    subtitle: "۱۰۰ امتیاز برای هر معرفی موفق",
    icon: <Diversity1OutlinedIcon sx={{ fontSize: 24 }} />,
  },
];

const FAQS = [
  {
    q: "آیا امتیازها تاریخ انقضا دارند؟",
    a: "امتیازهای کسب‌شده تا ۱۲ ماه پس از آخرین فعالیت یا خرید شما معتبر هستند و با هر سفارش جدید، اعتبار کل امتیازها تمدید می‌شود.",
  },
  {
    q: "چطور می‌توانم سطح خود را ارتقا دهم؟",
    a: "با جمع‌آوری امتیاز از طریق خرید محصولات، ثبت نقد و بررسی یا دعوت از دوستان، سطح عضویت شما به‌صورت خودکار ارتقا پیدا می‌کند.",
  },
  {
    q: "امتیاز خرید چه زمانی به حسابم اضافه می‌شود؟",
    a: "طبق قوانین لجر وفاداری، امتیاز هر سفارش پس از تایید تحویل و اتمام بازه بررسی مرجوعی به‌طور خودکار در حساب شما ثبت می‌شود.",
  },
];

function renderTierIcon(icon: TierItem["icon"], color: string) {
  const sx = { fontSize: 22, color };
  switch (icon) {
    case "diamond":
      return <DiamondOutlinedIcon sx={sx} />;
    case "gold":
      return <WorkspacePremiumOutlinedIcon sx={sx} />;
    case "silver":
      return <VerifiedOutlinedIcon sx={sx} />;
    case "bronze":
      return <CardGiftcardOutlinedIcon sx={sx} />;
  }
}

export default function LoyaltyPage() {
  const [memberPoints, setMemberPoints] = useState<number>(0);
  const [lifetimePoints, setLifetimePoints] = useState<number>(0);
  const [hasServerProfile, setHasServerProfile] = useState<boolean>(false);
  const [selectedTierId, setSelectedTierId] = useState<string>("PEARL");
  const [rewards, setRewards] = useState<DisplayReward[]>(DEFAULT_REWARDS);
  const [purchaseAmountToman, setPurchaseAmountToman] = useState<number>(3_000_000);
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinPhone, setJoinPhone] = useState("");
  const [joinReferralCode, setJoinReferralCode] = useState("");
  const [joinBusy, setJoinBusy] = useState(false);
  const [myReferralCode, setMyReferralCode] = useState<string>("");
  const [referralCount, setReferralCount] = useState<number>(0);
  const [referredBy, setReferredBy] = useState<string | null>(null);
  const [referralInput, setReferralInput] = useState<string>("");
  const [referralBusy, setReferralBusy] = useState<boolean>(false);
  const [referralReport, setReferralReport] = useState<CustomerReferralReportDto | null>(null);
  const [referralReportLoading, setReferralReportLoading] = useState<boolean>(false);
  const [referralReportError, setReferralReportError] = useState<string | null>(null);
  const [snack, setSnack] = useState<{ open: boolean; message: string; severity: "success" | "info" | "warning" }>({
    open: false,
    message: "",
    severity: "success",
  });
  const rewardsScrollRef = useRef<HTMLDivElement | null>(null);
  const pageRef = useRef<HTMLDivElement | null>(null);
  const statusCardRef = useRef<HTMLDivElement | null>(null);

  const applyServerProfile = (p: ServerCustomerProfile) => {
    const lifetime =
      (p as ServerCustomerProfile & { lifetimeEarnedPoints?: number }).lifetimeEarnedPoints ??
      p.loyaltyPoints;
    setMemberPoints(p.loyaltyPoints);
    setLifetimePoints(lifetime);
    setHasServerProfile(true);
    setSelectedTierId(resolveTierId(p.loyaltyTier, lifetime));
    setMyReferralCode(p.referralCode ?? "");
    setReferralCount(p.referralCount ?? 0);
    setReferredBy(p.referredBy ?? null);
  };

  const loadReferralReport = async (phone: string) => {
    const clean = phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
    if (!/^09\d{9}$/.test(clean)) return;
    setReferralReportLoading(true);
    setReferralReportError(null);
    try {
      const report = await fetchCustomerReferralReport(clean);
      setReferralReport(report);
    } catch (err) {
      setReferralReportError(
        err instanceof Error ? err.message : "خطا در دریافت گزارش کدهای تخفیف و معرفی.",
      );
    } finally {
      setReferralReportLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const refParam = new URLSearchParams(window.location.search).get("ref");
      if (refParam) {
        const cleanRef = refParam.trim().toUpperCase();
        setReferralInput(cleanRef);
        setJoinReferralCode(cleanRef);
      }
    }
    fetchPublicLoyaltyRewards()
      .then((res) => {
        const active = (res.items || []).filter((item) => item.isActive);
        if (active.length > 0) {
          setRewards(active.map(mapServerReward));
        }
      })
      .catch(() => null);

    const savedPhone = getSavedCustomerPhone();
    if (savedPhone) {
      setJoinPhone(savedPhone);
      fetchServerCustomerProfile(savedPhone)
        .then(applyServerProfile)
        .catch(() => null);
      void loadReferralReport(savedPhone);
    }
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !pageRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (statusCardRef.current) {
        gsap.to(statusCardRef.current, {
          y: -8,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      gsap.from(".gsap-tier-card", {
        y: 34,
        rotationY: 12,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".gsap-tiers-grid",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".gsap-reward-card", {
        y: 28,
        rotation: -4,
        scale: 0.92,
        opacity: 0,
        duration: 0.6,
        stagger: 0.09,
        ease: "back.out(1.3)",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".gsap-rewards-grid",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".gsap-earn-icon", {
        scale: 0.6,
        rotation: -35,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: "back.out(1.6)",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".gsap-earn-grid",
          start: "top 88%",
          once: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const selectedTier = TIERS.find((t) => t.id === selectedTierId) ?? TIERS[TIERS.length - 1]!;
  const tierProgressPoints = hasServerProfile ? lifetimePoints : memberPoints;
  const nextGoal = tierProgressPoints < 1000 ? 1000 : 2000;
  const nextTierLabel = tierProgressPoints < 1000 ? "طلایی (GOLD)" : "اتریال VIP";
  const progressPct =
    tierProgressPoints >= 2000
      ? 100
      : Math.min(100, Math.round((tierProgressPoints / nextGoal) * 100));
  const pointsRemaining = Math.max(0, nextGoal - tierProgressPoints);
  const simulatedEarnedPoints = Math.floor(purchaseAmountToman / 100_000) * 10;

  const handleSelectTier = (tierId: string) => {
    setSelectedTierId(tierId);
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) {
      gsap.fromTo(
        ".gsap-status-badge",
        { rotation: -180, scale: 0.7 },
        { rotation: 0, scale: 1, duration: 0.55, ease: "back.out(1.7)" },
      );
    }
  };

  const handleRedeem = async (reward: DisplayReward) => {
    if (memberPoints < reward.pointsCost) {
      setSnack({
        open: true,
        severity: "warning",
        message: `برای دریافت «${reward.title}» به ${formatFaNumber(reward.pointsCost - memberPoints)} امتیاز بیشتر نیاز دارید.`,
      });
      return;
    }
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) {
      gsap.fromTo(
        `#reward-card-${reward.id}`,
        { scale: 0.94, rotation: -3 },
        { scale: 1, rotation: 0, duration: 0.45, ease: "back.out(1.8)" },
      );
    }

    const activePhone = getSavedCustomerPhone() || joinPhone.trim();
    if (!activePhone) {
      setJoinOpen(true);
      setSnack({
        open: true,
        severity: "warning",
        message: "برای دریافت کد تخفیف واقعی، ابتدا شماره موبایل خود را در باشگاه درماکلاب ثبت کنید.",
      });
      return;
    }

    try {
      const res = await redeemLoyaltyToCoupon(activePhone, {
        rewardId: reward.isServerReward ? reward.id : undefined,
        pointsToRedeem: reward.pointsCost,
      });
      setMemberPoints((prev) => Math.max(0, prev - res.pointsSpent));
      if (typeof window !== "undefined") {
        localStorage.setItem("dermavia_v6_selected_coupon", res.code);
      }
      const discountLabel = res.discountPercent
        ? ` (${formatFaNumber(res.discountPercent)}٪)`
        : res.discountValue
          ? ` (${formatPriceMinor(res.discountValue)})`
          : "";
      setSnack({
        open: true,
        severity: "success",
        message: `کد تخفیف واقعی یک‌بارمصرف ${res.code}${discountLabel} صادر شد و در تسویه قابل استفاده است!`,
      });
      void loadReferralReport(activePhone);
    } catch (err) {
      setSnack({
        open: true,
        severity: "warning",
        message: err instanceof Error ? err.message : "خطا در تبدیل امتیاز به کد تخفیف",
      });
    }
  };

  const scrollRewards = (dir: "left" | "right") => {
    if (!rewardsScrollRef.current) return;
    const offset = dir === "left" ? -320 : 320;
    rewardsScrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  const handleJoinSubmit = async () => {
    const cleanPhone = joinPhone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
    if (!/^09\d{9}$/.test(cleanPhone)) {
      setSnack({
        open: true,
        severity: "warning",
        message: "لطفاً شماره موبایل معتبر ۱۱ رقمی (شروع با ۰۹) وارد کنید.",
      });
      return;
    }

    setJoinBusy(true);
    try {
      setSavedCustomerPhone(cleanPhone);
      await saveServerCustomerProfile(cleanPhone, { consentMarketing: true }).catch(() => null);

      const refCode = joinReferralCode.trim().toUpperCase();
      let referralClaimedMsg = "";
      if (refCode) {
        try {
          const claimRes = await claimReferralCode(cleanPhone, refCode);
          referralClaimedMsg = ` و ${formatFaNumber(claimRes.inviteePointsAdded)} امتیاز خوش‌آمدگویی معرفی برایتان ثبت شد.`;
        } catch (err) {
          setSnack({
            open: true,
            severity: "warning",
            message: err instanceof Error ? err.message : "ثبت کد معرف با خطا مواجه شد",
          });
        }
      }

      const profile = await fetchServerCustomerProfile(cleanPhone).catch(() => null);
      if (profile) {
        applyServerProfile(profile);
      }
      void loadReferralReport(cleanPhone);
      setJoinOpen(false);
      setSnack({
        open: true,
        severity: "success",
        message: `عضویت شما در باشگاه درماکلاب همگام‌سازی شد${referralClaimedMsg || " و امتیازهای شما از سرور به‌روزرسانی گردید."}`,
      });
    } finally {
      setJoinBusy(false);
    }
  };

  return (
    <MuiRtlThemeProvider>
      <Box
        ref={pageRef}
        sx={{ bgcolor: "var(--dv-canvas, #F9F7F4)", color: "var(--dv-ink, #1F1A1C)", pb: 8, overflowX: "hidden" }}
      >
        {/* 1. HERO SECTION */}
        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            background:
              "linear-gradient(125deg, var(--dv-champagne, #C9A875) 0%, var(--dv-plum, #5C2E42) 42%, var(--dv-plum, #5C2E42) 74%, var(--dv-plum-deep, #3D1F2D) 100%)",
            color: "var(--dv-canvas, #F9F7F4)",
            pt: { xs: 12, md: 14 },
            pb: { xs: 8, md: 10 },
          }}
        >
          <MotionFloatingOrb
            size={300}
            color="rgba(201, 168, 117, 0.24)"
            top="-60px"
            left="12%"
            duration={9}
          />
          <MotionFloatingOrb
            size={260}
            color="rgba(246, 239, 242, 0.16)"
            bottom="-80px"
            right="8%"
            duration={11}
          />

          <Container maxWidth="lg" sx={{ position: "relative", zIndex: 2 }}>
            <nav aria-label="مسیر صفحه" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18, fontSize: "0.84rem", color: "rgba(255,255,255,0.82)" }}>
              <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>خانه</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" style={{ color: "var(--dv-canvas, #F9F7F4)", fontWeight: 700 }}>باشگاه مشتریان VIP</span>
            </nav>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1.15fr 0.85fr" },
                gap: { xs: 4, md: 6 },
                alignItems: "center",
              }}
            >
              {/* Right Side (RTL): Copy & CTAs */}
              <Box>
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 2, gap: 1 }}>
                    <Chip
                      icon={<AutoAwesomeIcon sx={{ color: "var(--dv-gold-pure, #C9A875) !important", fontSize: 16 }} />}
                      label="باشگاه اختصاصی درمالایت"
                      size="small"
                      sx={{
                        bgcolor: "rgba(255,255,255,0.16)",
                        color: "var(--dv-canvas, #F9F7F4)",
                        backdropFilter: "blur(8px)",
                        border: "1px solid rgba(255,255,255,0.22)",
                        fontWeight: 600,
                      }}
                    />
                  </Stack>

                  <Typography
                    variant="h1"
                    sx={{
                      fontSize: { xs: "1.9rem", md: "2.85rem" },
                      lineHeight: 1.35,
                      letterSpacing: 0,
                      mb: 2,
                      color: "var(--dv-canvas, #F9F7F4)",
                    }}
                  >
                    پاداش وفاداری شما؛
                    <br />
                    فراتر از یک خرید
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: { xs: "0.95rem", md: "1.05rem" },
                      lineHeight: 1.85,
                      color: "rgba(255,255,255,0.9)",
                      maxWidth: 540,
                      mb: 3.5,
                    }}
                  >
                    در باشگاه مشتریان درمالایت، هر خرید شما ارزشی به امتیاز و پاداش‌های
                    متفاوت می‌دهد؛ از تخفیف‌های اختصاصی تا هدیه‌های تولد و مشاوره تخصصی کاملاً علمی در انتظار شماست.
                  </Typography>

                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ gap: 1.5 }}>
                    <Button
                      variant="contained"
                      size="large"
                      onClick={() => setJoinOpen(true)}
                      sx={{
                        bgcolor: "var(--dv-paper, #FFFFFF)",
                        color: "var(--dv-navy, #3D1F2D)",
                        px: 3.5,
                        py: 1.3,
                        minHeight: 44,
                        "&:hover": { bgcolor: "var(--dv-canvas, #F9F7F4)" },
                      }}
                    >
                      عضویت رایگان در باشگاه
                    </Button>
                    <Button
                      variant="outlined"
                      size="large"
                      href="#how-to-earn"
                      sx={{
                        color: "var(--dv-canvas, #F9F7F4)",
                        borderColor: "rgba(255,255,255,0.45)",
                        bgcolor: "rgba(255,255,255,0.1)",
                        backdropFilter: "blur(8px)",
                        px: 3,
                        py: 1.3,
                        minHeight: 44,
                        "&:hover": {
                          borderColor: "var(--dv-canvas, #F9F7F4)",
                          bgcolor: "rgba(255,255,255,0.2)",
                        },
                      }}
                    >
                      نحوه کسب امتیاز
                    </Button>
                  </Stack>
                </motion.div>
              </Box>

              {/* Left Side (RTL): Floating Glass Status Card */}
              <div ref={statusCardRef}>
                <Card
                  sx={{
                    background: "rgba(255, 255, 255, 0.14)",
                    backdropFilter: "blur(18px)",
                    border: "1px solid rgba(255, 255, 255, 0.28)",
                    boxShadow: "0 24px 48px rgba(61, 31, 45, 0.28)",
                    color: "var(--dv-canvas, #F9F7F4)",
                    p: { xs: 2.5, md: 3.5 },
                  }}
                >
                  <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2.5 }}>
                    <Box>
                      <Typography sx={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.78)", mb: 0.5 }}>
                        سطح فعلی شما
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: "var(--dv-canvas, #F9F7F4)" }}>
                        {selectedTier.name} ({selectedTier.englishName})
                      </Typography>
                    </Box>

                    <Box
                      className="gsap-status-badge"
                      sx={{
                        width: 46,
                        height: 46,
                        borderRadius: "14px",
                        bgcolor: "var(--dv-gold-pure, #C9A875)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 8px 20px rgba(201, 168, 117, 0.36)",
                      }}
                    >
                      <WorkspacePremiumOutlinedIcon sx={{ color: "var(--dv-navy, #3D1F2D)", fontSize: 26 }} />
                    </Box>
                  </Stack>

                  <Box sx={{ mb: 2 }}>
                    <Typography sx={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.78)" }}>
                      امتیاز شما
                    </Typography>
                    <Typography component="div" sx={{ fontSize: "2.25rem", fontWeight: 800, lineHeight: 1.2 }}>
                      <MotionNumberCounter value={memberPoints} />
                    </Typography>
                  </Box>

                  <LinearProgress
                    variant="determinate"
                    value={progressPct}
                    sx={{
                      height: 8,
                      borderRadius: 99,
                      bgcolor: "rgba(255,255,255,0.22)",
                      mb: 1.2,
                      "& .MuiLinearProgress-bar": {
                        borderRadius: 99,
                        background: "var(--dv-champagne, #C9A875)",
                      },
                    }}
                  />

                  <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
                    <Typography sx={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.88)" }}>
                      {formatFaNumber(tierProgressPoints)} / {formatFaNumber(nextGoal)} امتیاز کل
                    </Typography>
                    <Typography sx={{ fontSize: "0.75rem", color: "var(--dv-gold-bright, #FBF6EC)", fontWeight: 600 }}>
                      {pointsRemaining > 0
                        ? `${formatFaNumber(pointsRemaining)} امتیاز تا سطح ${nextTierLabel}`
                        : "به بالاترین سطح (اتریال VIP) رسیده‌اید!"}
                    </Typography>
                  </Stack>
                </Card>

              </div>
            </Box>
          </Container>
        </Box>

        {/* 2. MEMBERSHIP TIERS ("سطوح عضویت درما کلاب") */}
        <Box sx={{ bgcolor: "var(--dv-surface, #F2EEE9)", py: { xs: 6, md: 8 } }}>
          <Container maxWidth="lg">
            <MotionSection>
              <Box sx={{ textAlign: "center", mb: 5 }}>
                <Typography
                  variant="h2"
                  sx={{ fontSize: { xs: "1.6rem", md: "2rem" }, color: "var(--dv-navy, #3D1F2D)", mb: 1.2 }}
                >
                  سطوح عضویت درما کلاب درمالایت
                </Typography>
                <Typography sx={{ color: "var(--dv-muted, #705649)", fontSize: "0.95rem" }}>
                  با هر خرید یا فعالیت در سایت، سطح خود را ارتقا دهید و از مزایای شگفت‌انگیز هر سطح بهره‌مند شوید.
                </Typography>
              </Box>
            </MotionSection>

            <Box
              className="gsap-tiers-grid"
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  lg: "repeat(3, 1fr)",
                },
                gap: 2.5,
                alignItems: "stretch",
                perspective: "1000px",
              }}
            >
              {TIERS.map((tier) => {
                const isSelected = selectedTierId === tier.id;
                return (
                  <MotionHoverCard
                    key={tier.id}
                    className="gsap-tier-card"
                    onClick={() => handleSelectTier(tier.id)}
                  >
                      <Card
                        sx={{
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          cursor: "pointer",
                          position: "relative",
                          overflow: "hidden",
                          p: 1,
                          background: tier.featured
                            ? "linear-gradient(155deg, var(--dv-plum-deep, #3D1F2D) 0%, var(--dv-plum, #5C2E42) 48%, var(--dv-plum, #5C2E42) 100%)"
                            : "var(--dv-paper, #FFFFFF)",
                          color: tier.featured ? "var(--dv-canvas, #F9F7F4)" : "var(--dv-ink, #1F1A1C)",
                          border: isSelected
                            ? `2px solid ${tier.featured ? "var(--dv-champagne, #C9A875)" : tier.accentColor}`
                            : `1.5px solid ${tier.borderColor}`,
                          boxShadow: isSelected
                            ? "0 18px 36px rgba(92, 46, 66, 0.18)"
                            : "0 8px 24px rgba(31, 26, 28, 0.06)",
                          transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                        }}
                      >
                        <CardContent sx={{ flexGrow: 1 }}>
                          <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                            <Box
                              sx={{
                                width: 48,
                                height: 48,
                                borderRadius: "14px",
                                bgcolor: tier.featured
                                  ? "rgba(255,255,255,0.14)"
                                  : "var(--dv-champagne-bg, #F7F2E8)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              {renderTierIcon(tier.icon, tier.accentColor)}
                            </Box>
                          </Box>

                          <Typography
                            variant="h6"
                            sx={{
                              textAlign: "center",
                              fontWeight: 800,
                              mb: 0.5,
                              color: tier.featured ? "#FFFFFF" : "var(--dv-ink, #1F1A1C)",
                            }}
                          >
                            {tier.name}
                          </Typography>
                          <Typography
                            sx={{
                              textAlign: "center",
                              fontSize: "0.78rem",
                              color: tier.featured ? "rgba(255,255,255,0.8)" : "var(--dv-muted, #705649)",
                              mb: 2.5,
                            }}
                          >
                            {tier.range}
                          </Typography>

                          <Stack spacing={1.2}>
                            {tier.perks.map((perk, idx) => (
                              <Stack key={idx} direction="row" spacing={1} sx={{ alignItems: "flex-start", gap: 1 }}>
                                <CheckCircleOutlineOutlinedIcon
                                  sx={{
                                    fontSize: 17,
                                    mt: "2px",
                                    color: tier.featured ? "var(--dv-gold-pure, #C9A875)" : tier.accentColor,
                                    flexShrink: 0,
                                  }}
                                />
                                <Typography
                                  sx={{
                                    fontSize: "0.82rem",
                                    lineHeight: 1.55,
                                    color: tier.featured ? "rgba(255,255,255,0.92)" : "var(--dv-ink-soft, #594F53)",
                                  }}
                                >
                                  {perk}
                                </Typography>
                              </Stack>
                            ))}
                          </Stack>
                        </CardContent>

                        <Box sx={{ p: 2, pt: 0 }}>
                          <Button
                            fullWidth
                            variant="contained"
                            sx={{
                              bgcolor: tier.buttonBg,
                              color: tier.buttonColor,
                              py: 1,
                              minHeight: 44,
                              fontSize: "0.85rem",
                              "&:hover": {
                                bgcolor: tier.buttonBg,
                                opacity: 0.92,
                              },
                            }}
                          >
                            {tier.buttonLabel}
                          </Button>
                        </Box>
                      </Card>

                    </MotionHoverCard>
                  );
                })}
              </Box>

            {/* Active Tier Quick Code Spotlight */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedTier.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <Card
                  sx={{
                    mt: 3.5,
                    p: { xs: 2, md: 2.5 },
                    border: "1px solid var(--dv-sand, #E8E2DC)",
                    bgcolor: "var(--dv-paper, #FFFFFF)",
                    display: "flex",
                    flexDirection: { xs: "column", md: "row" },
                    alignItems: { xs: "flex-start", md: "center" },
                    justifyContent: "space-between",
                    gap: 2,
                  }}
                >
                  <Box>
                    <Typography
                      component="div"
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        color: "var(--dv-ink, #1F1A1C)",
                        display: "flex",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 0.75,
                      }}
                    >
                      <span>کد فعال‌سازی {selectedTier.name}:</span>
                      <Chip
                        label={selectedTier.coupon}
                        size="small"
                        color="primary"
                        sx={{ fontWeight: 700 }}
                      />
                    </Typography>
                    <Typography sx={{ fontSize: "0.82rem", color: "var(--dv-muted, #705649)", mt: 0.5 }}>
                      می‌توانید این کد نمونه را در کشوی سبد خرید اعمال کنید.
                    </Typography>
                  </Box>
                  <Button component={Link} href="/products" variant="contained" color="primary" sx={{ minHeight: 44 }}>
                    مشاهده محصولات و خرید ←
                  </Button>
                </Card>

              </motion.div>
            </AnimatePresence>
          </Container>
        </Box>

        {/* 3. EXCLUSIVE BENEFITS ("مزایایی که فقط مختص شماست") */}
        <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
          <MotionSection>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "0.85fr 1.15fr" },
                gap: 4,
                alignItems: "center",
              }}
            >
              {/* Right column in RTL */}
              <Box>
                <Typography
                  variant="h2"
                  sx={{ fontSize: { xs: "1.6rem", md: "2rem" }, color: "var(--dv-navy, #3D1F2D)", mb: 1.5, lineHeight: 1.35 }}
                >
                  مزایایی که فقط
                  <br />
                  مختص شماست
                </Typography>
                <Typography sx={{ color: "var(--dv-muted, #705649)", fontSize: "0.95rem", lineHeight: 1.8, mb: 2.5 }}>
                  باشگاه درمالایت فراتر از یک سیستم جمع‌آوری امتیاز است؛ ما این امکانات را برای
                  تجربه بهتر شما از روتین پوستی فراهم کرده‌ایم.
                </Typography>
                <Button
                  component={Link}
                  href="/about"
                  variant="text"
                  color="primary"
                  sx={{ px: 0, fontWeight: 700, minHeight: 44 }}
                >
                  همه مزایا را مطالعه کنید ←
                </Button>
              </Box>

              {/* Left column in RTL: 2x2 Grid */}
              <MotionStaggerGrid>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                    gap: 2.5,
                  }}
                >
                  {BENEFITS.map((item) => (
                    <MotionHoverCard key={item.title} lift={-4}>
                      <Card
                        sx={{
                          height: "100%",
                          bgcolor: "var(--dv-paper, #FFFFFF)",
                          border: "1px solid var(--dv-sand, #E8E2DC)",
                          boxShadow: "0 8px 24px rgba(31, 26, 28, 0.06)",
                          p: 1,
                        }}
                      >
                        <CardContent>
                          <Box
                            sx={{
                              width: 42,
                              height: 42,
                              borderRadius: "12px",
                              bgcolor: "var(--dv-rose-mist, #F6EFF2)",
                              color: "var(--dv-action, #5C2E42)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              mb: 1.5,
                            }}
                          >
                            {item.icon}
                          </Box>
                          <Typography variant="h6" sx={{ fontSize: "1rem", fontWeight: 800, color: "var(--dv-ink, #1F1A1C)", mb: 0.8 }}>
                            {item.title}
                          </Typography>
                          <Typography sx={{ fontSize: "0.84rem", color: "var(--dv-muted, #705649)", lineHeight: 1.7 }}>
                            {item.desc}
                          </Typography>
                        </CardContent>
                      </Card>

                    </MotionHoverCard>
                  ))}
                </Box>
              </MotionStaggerGrid>
            </Box>
          </MotionSection>
        </Container>

        {/* 4. REWARDS MARKETPLACE ("بازار پاداش‌ها") */}
        <Container maxWidth="lg" sx={{ py: 2 }}>
          <MotionSection>
            <Box
              sx={{
                borderRadius: { xs: "22px", md: "28px" },
                background: "linear-gradient(145deg, var(--dv-plum-deep, #3D1F2D) 0%, var(--dv-plum-deep, #3D1F2D) 52%, var(--dv-plum, #5C2E42) 100%)",
                border: "1px solid rgba(201, 168, 117, 0.18)",
                color: "var(--dv-canvas, #F9F7F4)",
                p: { xs: 2.25, sm: 3, md: 5 },
                position: "relative",
                overflow: "hidden",
              }}
            >
              <Stack
                direction="row"
                sx={{ justifyContent: "space-between", alignItems: "center", mb: { xs: 2.5, md: 4 }, gap: 1.5 }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="h2" sx={{ fontSize: { xs: "1.35rem", md: "1.9rem" }, color: "var(--dv-canvas, #F9F7F4)", mb: 0.5 }}>
                    بازار پاداش‌ها
                  </Typography>
                  <Typography sx={{ color: "rgba(255,255,255,0.8)", fontSize: { xs: "0.82rem", md: "0.9rem" } }}>
                    امتیازهای خود را به این محصولات و خدمات تبدیل کنید:
                  </Typography>
                </Box>

                <Stack direction="row" spacing={1} sx={{ gap: 1, flexShrink: 0 }}>
                  <IconButton
                    aria-label="قبلی"
                    onClick={() => scrollRewards("right")}
                    sx={{
                      width: { xs: 38, md: 44 },
                      height: { xs: 38, md: 44 },
                      bgcolor: "rgba(255,255,255,0.12)",
                      color: "var(--dv-canvas, #F9F7F4)",
                      "&:hover": { bgcolor: "rgba(255,255,255,0.22)" },
                    }}
                  >
                    <ChevronRightIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    aria-label="بعدی"
                    onClick={() => scrollRewards("left")}
                    sx={{
                      width: { xs: 38, md: 44 },
                      height: { xs: 38, md: 44 },
                      bgcolor: "rgba(255,255,255,0.12)",
                      color: "var(--dv-canvas, #F9F7F4)",
                      "&:hover": { bgcolor: "rgba(255,255,255,0.22)" },
                    }}
                  >
                    <ChevronLeftIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Stack>

              <Box
                ref={rewardsScrollRef}
                className="gsap-rewards-grid"
                sx={{
                  display: "grid",
                  gridAutoFlow: "column",
                  gridAutoColumns: { xs: "84%", sm: "46%", md: "23.5%" },
                  gap: { xs: 1.5, md: 2.5 },
                  overflowX: "auto",
                  scrollSnapType: "x mandatory",
                  WebkitOverflowScrolling: "touch",
                  pb: 1,
                  scrollbarWidth: "none",
                  "&::-webkit-scrollbar": { display: "none" },
                }}
              >
                {rewards.map((reward) => (
                  <motion.div
                    key={reward.id}
                    id={`reward-card-${reward.id}`}
                    className="gsap-reward-card"
                    style={{ scrollSnapAlign: "start" }}
                    whileHover={{ y: -6 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card
                      sx={{
                        bgcolor: "rgba(255,255,255,0.09)",
                        backdropFilter: "blur(10px)",
                        border: "1px solid rgba(255,255,255,0.16)",
                        color: "var(--dv-canvas, #F9F7F4)",
                        p: 1.5,
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                    >
                      <Box>
                        <Box
                          sx={{
                            height: 150,
                            borderRadius: "14px",
                            mb: 2,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            background:
                              reward.visual === "serum"
                                ? "linear-gradient(135deg, var(--dv-plum-deep, #3D1F2D) 0%, var(--dv-muted, #705649) 100%)"
                                : reward.visual === "cream"
                                ? "linear-gradient(135deg, var(--dv-paper, #FFFFFF) 0%, var(--dv-surface, #F2EEE9) 100%)"
                                : reward.visual === "consult"
                                ? "linear-gradient(135deg, var(--dv-plum-deep, #3D1F2D) 0%, var(--dv-plum, #5C2E42) 100%)"
                                : "linear-gradient(135deg, var(--dv-plum-deep, #3D1F2D) 0%, var(--dv-champagne, #C9A875) 100%)",
                            color: reward.visual === "cream" ? "var(--dv-plum-deep, #3D1F2D)" : "var(--dv-canvas, #F9F7F4)",
                            position: "relative",
                          }}
                        >
                          <Chip
                            label={reward.tag}
                            size="small"
                            sx={{
                              position: "absolute",
                              top: 10,
                              right: 10,
                              fontSize: "0.68rem",
                              bgcolor: "rgba(61, 31, 45, 0.55)",
                              color: "var(--dv-canvas, #F9F7F4)",
                            }}
                          />
                          {reward.visual === "consult" ? (
                            <FaceRetouchingNaturalOutlinedIcon sx={{ fontSize: 48, opacity: 0.9 }} />
                          ) : (
                            <CardGiftcardOutlinedIcon sx={{ fontSize: 48, opacity: 0.85 }} />
                          )}
                        </Box>

                        <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", mb: 1.5 }}>
                          {reward.title}
                        </Typography>
                      </Box>

                      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
                        <Typography sx={{ color: "var(--dv-gold-pure, #C9A875)", fontWeight: 700, fontSize: "0.85rem" }}>
                          {formatFaNumber(reward.pointsCost)} امتیاز
                        </Typography>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => handleRedeem(reward)}
                          sx={{
                            bgcolor: "var(--dv-paper, #FFFFFF)",
                            color: "var(--dv-navy, #3D1F2D)",
                            px: 1.8,
                            minHeight: 44,
                            fontSize: "0.78rem",
                            "&:hover": { bgcolor: "var(--dv-gold-pure, #C9A875)" },
                          }}
                        >
                          {reward.cta}
                        </Button>
                      </Stack>
                    </Card>

                  </motion.div>
                ))}
              </Box>
            </Box>
          </MotionSection>
        </Container>

        {/* 5. HOW TO EARN POINTS ("چگونه امتیاز کسب کنیم؟") + SIMULATOR */}
        <Container id="how-to-earn" maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
          <MotionSection>
            <Box sx={{ textAlign: "center", mb: 5 }}>
              <Typography
                variant="h2"
                sx={{ fontSize: { xs: "1.6rem", md: "2rem" }, color: "var(--dv-navy, #3D1F2D)", mb: 1 }}
              >
                چگونه امتیاز کسب کنیم؟
              </Typography>
              <Typography sx={{ color: "var(--dv-muted, #705649)", fontSize: "0.95rem" }}>
                مسیر ساده و شفاف برای ارتقای سطح در درما کلاب درمالایت
              </Typography>
            </Box>

            <MotionStaggerGrid>
              <Box
                className="gsap-earn-grid"
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
                  gap: 3,
                  borderTop: "1px solid var(--dv-sand, #E8E2DC)",
                  pt: 4,
                }}
              >
                {EARN_STEPS.map((step) => (
                  <MotionHoverCard key={step.title} lift={-4}>
                    <Box sx={{ textAlign: "center", px: 1 }}>
                      <Box
                        className="gsap-earn-icon"
                        sx={{
                          width: 54,
                          height: 54,
                          borderRadius: "16px",
                          bgcolor: "var(--dv-rose-mist, #F6EFF2)",
                          color: "var(--dv-action, #5C2E42)",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          mb: 1.5,
                        }}
                      >
                        {step.icon}
                      </Box>
                      <Typography sx={{ fontWeight: 800, fontSize: "1rem", color: "var(--dv-ink, #1F1A1C)", mb: 0.5 }}>
                        {step.title}
                      </Typography>
                      <Typography sx={{ fontSize: "0.84rem", color: "var(--dv-muted, #705649)" }}>
                        {step.subtitle}
                      </Typography>
                    </Box>
                  </MotionHoverCard>
                ))}
              </Box>
            </MotionStaggerGrid>

            {/* Interactive Referral Invite Card */}
            <Card
              id="referral-box"
              sx={{
                mt: 4,
                p: { xs: 2.5, md: 3 },
                borderRadius: "20px",
                border: "1px solid var(--dv-sand, #E8E2DC)",
                bgcolor: "var(--dv-paper, #FFFFFF)",
                boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.75)",
                display: "grid",
                gap: 2.5,
              }}
            >
              <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: "1rem", color: "var(--dv-navy, #3D1F2D)" }}>
                    کد معرف اختصاصی شما (۱۰۰ امتیاز برای هر دعوت موفق)
                  </Typography>
                  <Typography sx={{ fontSize: "0.84rem", color: "var(--dv-muted, #635B58)", mt: 0.5 }}>
                    کد{" "}
                    <strong dir="ltr" style={{ color: "var(--dv-action, #5C2E42)" }}>
                      {myReferralCode || "ثبت شماره برای دریافت کد"}
                    </strong>{" "}
                    را برای دوستان خود ارسال کنید.{" "}
                    {referralCount > 0 && (
                      <span>• دعوت‌های موفق شما: <strong>{formatFaNumber(referralCount)}</strong></span>
                    )}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
                  <Button
                    variant="contained"
                    onClick={() => {
                      const code = myReferralCode;
                      if (!code) {
                        setJoinOpen(true);
                        setSnack({ open: true, severity: "warning", message: "ابتدا شماره موبایل خود را ثبت کنید تا کد معرف اختصاصی شما از سرور صادر شود." });
                        return;
                      }
                      navigator.clipboard?.writeText(code);
                      setSnack({
                        open: true,
                        severity: "success",
                        message: `کد معرف ${code} کپی شد.`,
                      });
                    }}
                    sx={{
                      bgcolor: "var(--dv-action, #5C2E42)",
                      "&:hover": { bgcolor: "var(--dv-action-hover, #3D1F2D)" },
                      borderRadius: "12px",
                      minHeight: 44,
                      px: 2.5,
                      fontWeight: 700,
                    }}
                  >
                    کپی کد معرف
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      const code = myReferralCode;
                      if (!code) {
                        setJoinOpen(true);
                        setSnack({ open: true, severity: "warning", message: "ابتدا شماره موبایل خود را ثبت کنید تا لینک دعوت اختصاصی شما صادر شود." });
                        return;
                      }
                      const link = typeof window !== "undefined" ? `${window.location.origin}/loyalty?ref=${code}` : "";
                      navigator.clipboard?.writeText(link);
                      setSnack({
                        open: true,
                        severity: "success",
                        message: "لینک دعوت اختصاصی کپی شد.",
                      });
                    }}
                    sx={{
                      borderColor: "var(--dv-sand, #E8E2DC)",
                      color: "var(--dv-navy, #3D1F2D)",
                      borderRadius: "12px",
                      minHeight: 44,
                      px: 2.5,
                      fontWeight: 700,
                    }}
                  >
                    کپی لینک دعوت
                  </Button>
                </Box>
              </Box>

              {/* Claim Referral Code Form */}
              <Box
                sx={{
                  pt: 2,
                  borderTop: "1px solid var(--dv-sand, #E8E2DC)",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                }}
              >
                <Typography sx={{ fontSize: "0.84rem", color: "var(--dv-muted, #635B58)" }}>
                  {referredBy
                    ? `کد معرف برای حساب شما قبلاً ثبت شده است (معرف: ${referredBy}).`
                    : "کد معرف از دوستانتان دریافت کرده‌اید؟ با ثبت آن ۵۰ امتیاز خوش‌آمدگویی بگیرید و ۱۰۰ امتیاز به دوستتان هدیه بدهید:"}
                </Typography>
                {!referredBy && (
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
                    <TextField
                      size="small"
                      placeholder="مثال: DL-1234"
                      value={referralInput}
                      onChange={(e) => setReferralInput(e.target.value)}
                      slotProps={{ htmlInput: { dir: "ltr", "aria-label": "کد معرف دوست" } }}
                      sx={{ width: 160, bgcolor: "#FFFFFF" }}
                    />
                    <Button
                      variant="outlined"
                      disabled={referralBusy}
                      onClick={async () => {
                        const activePhone = getSavedCustomerPhone() || joinPhone.trim();
                        if (!activePhone) {
                          setJoinOpen(true);
                          setSnack({ open: true, severity: "warning", message: "ابتدا شماره موبایل خود را ثبت کنید و سپس کد معرف را بزنید." });
                          return;
                        }
                        if (!referralInput.trim()) {
                          setSnack({ open: true, severity: "warning", message: "لطفاً کد معرف را وارد کنید." });
                          return;
                        }
                        setReferralBusy(true);
                        try {
                          const res = await claimReferralCode(activePhone, referralInput.trim());
                          setMemberPoints(res.newPoints);
                          setLifetimePoints((prev) => Math.max(prev + res.inviteePointsAdded, res.newPoints));
                          setSelectedTierId(resolveTierId(res.newTier, res.newPoints));
                          setReferredBy(referralInput.trim().toUpperCase());
                          setSnack({
                            open: true,
                            severity: "success",
                            message: `کد معرف ثبت شد! ${formatFaNumber(res.inviteePointsAdded)} امتیاز خوش‌آمدگویی به شما و ${formatFaNumber(res.referrerPointsAdded)} امتیاز به معرف اضافه شد.`,
                          });
                          void loadReferralReport(activePhone);
                        } catch (err) {
                          setSnack({
                            open: true,
                            severity: "warning",
                            message: err instanceof Error ? err.message : "خطا در ثبت کد معرف",
                          });
                        } finally {
                          setReferralBusy(false);
                        }
                      }}
                      sx={{
                        borderColor: "var(--dv-action, #5C2E42)",
                        color: "var(--dv-action, #5C2E42)",
                        borderRadius: "12px",
                        minHeight: 40,
                        px: 2,
                        fontWeight: 700,
                      }}
                    >
                      {referralBusy ? "در حال ثبت..." : "ثبت کد معرف"}
                    </Button>
                  </Box>
                )}
              </Box>
            </Card>

            {/* Exclusive Discount Codes, Points & Referral Report Card */}
            <Card
              id="referral-report-card"
              sx={{
                mt: 3,
                p: { xs: 2.5, md: 3 },
                borderRadius: "20px",
                border: "1px solid var(--dv-sand, #E8E2DC)",
                bgcolor: "var(--dv-paper, #FFFFFF)",
                boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.75)",
                display: "grid",
                gap: 2.5,
              }}
            >
              <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 1.5 }}>
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: "1.02rem", color: "var(--dv-navy, #3D1F2D)" }}>
                    کدهای تخفیف اختصاصی، امتیازات و سابقه معرفی
                  </Typography>
                  <Typography sx={{ fontSize: "0.84rem", color: "var(--dv-muted, #635B58)", mt: 0.4 }}>
                    مشاهده کدهای صادرشده یا اختصاص‌یافته، سفارش‌های ثبت‌شده با کد معرفی شما و تاریخچه امتیازات
                  </Typography>
                </Box>
                {referralReport && (
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    <Chip
                      size="small"
                      label={`دعوت موفق: ${formatFaNumber(referralReport.referralCount)}`}
                      sx={{ bgcolor: "rgba(92, 46, 66, 0.08)", color: "var(--dv-plum-deep, #3D1F2D)", fontWeight: 700 }}
                    />
                    <Chip
                      size="small"
                      label={`مجموع امتیاز کسب‌شده: ${formatFaNumber(referralReport.totalPointsEarned)}`}
                      sx={{ bgcolor: "rgba(201, 168, 117, 0.18)", color: "var(--dv-plum-deep, #3D1F2D)", fontWeight: 700 }}
                    />
                  </Box>
                )}
              </Box>

              {referralReportLoading && <LinearProgress sx={{ borderRadius: 2 }} />}

              {referralReportError && (
                <Alert severity="warning" sx={{ borderRadius: "12px" }}>
                  {referralReportError}
                </Alert>
              )}

              {!referralReportLoading && !referralReport && !referralReportError && (
                <Box
                  sx={{
                    p: 2,
                    borderRadius: "14px",
                    bgcolor: "var(--dv-canvas, #F9F7F4)",
                    border: "1px dashed var(--dv-sand, #E8E2DC)",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                  }}
                >
                  <Typography sx={{ fontSize: "0.86rem", color: "var(--dv-muted, #635B58)" }}>
                    برای مشاهده کدهای تخفیف اختصاصی، سفارش‌های معرفی و تاریخچه امتیازات خود، شماره موبایل را ثبت کنید.
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setJoinOpen(true)}
                    sx={{
                      borderColor: "var(--dv-action, #5C2E42)",
                      color: "var(--dv-action, #5C2E42)",
                      borderRadius: "10px",
                      fontWeight: 700,
                    }}
                  >
                    ثبت شماره موبایل
                  </Button>
                </Box>
              )}

              {referralReport && (() => {
                const issuedList = referralReport.issuedCoupons ?? [];
                const assignedList = referralReport.assignedCoupons ?? [];
                const combinedCoupons: Array<{ coupon: PromoCouponDto; roleLabel: string }> = [
                  ...issuedList.map((coupon) => ({ coupon, roleLabel: "کد معرفی صادرشده" })),
                  ...assignedList.map((coupon) => ({ coupon, roleLabel: "کد اختصاص‌یافته به شما" })),
                ];
                const ordersUsingIssuedCodes =
                  (referralReport as CustomerReferralReportDto & {
                    ordersUsingIssuedCodes?: CouponHistoryOrderItem[];
                  }).ordersUsingIssuedCodes ??
                  referralReport.recentOrders ??
                  [];
                const ledgerItems = referralReport.ledger ?? [];

                return (
                  <Box sx={{ display: "grid", gap: 2.5 }}>
                    {/* 1. Issued & Assigned Coupons */}
                    <Box>
                      <Typography sx={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--dv-navy, #3D1F2D)", mb: 1.2 }}>
                        کدهای تخفیف و معرفی ({formatFaNumber(combinedCoupons.length)})
                      </Typography>
                      {combinedCoupons.length === 0 ? (
                        <Typography sx={{ fontSize: "0.83rem", color: "var(--dv-muted, #635B58)" }}>
                          هنوز کد تخفیف اختصاصی یا معرفی برای این شماره ثبت نشده است.
                        </Typography>
                      ) : (
                        <Box
                          sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                            gap: 1.5,
                          }}
                        >
                          {combinedCoupons.map(({ coupon, roleLabel }) => {
                            const discountLabel =
                              coupon.discountType === "PERCENT"
                                ? `${formatFaNumber(coupon.value)}٪ تخفیف`
                                : `${formatPriceMinor(coupon.value)} تخفیف`;
                            const usageLabel = coupon.maxUses
                              ? `${formatFaNumber(coupon.usedCount)} از ${formatFaNumber(coupon.maxUses)} بار`
                              : `${formatFaNumber(coupon.usedCount)} بار`;
                            const scopeLabel =
                              coupon.productIdsJson && coupon.productIdsJson.length > 0
                                ? `محدود به ${formatFaNumber(coupon.productIdsJson.length)} محصول`
                                : "همه محصولات";

                            return (
                              <Box
                                key={`${roleLabel}-${coupon.id}`}
                                sx={{
                                  p: 1.75,
                                  borderRadius: "14px",
                                  border: "1px solid var(--dv-sand, #E8E2DC)",
                                  bgcolor: "var(--dv-canvas, #F9F7F4)",
                                  display: "grid",
                                  gap: 0.75,
                                }}
                              >
                                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                                  <Typography dir="ltr" sx={{ fontWeight: 800, fontSize: "0.95rem", color: "var(--dv-action, #5C2E42)" }}>
                                    {coupon.code}
                                  </Typography>
                                  <Chip
                                    size="small"
                                    label={coupon.isActive ? "فعال" : "غیرفعال"}
                                    color={coupon.isActive ? "success" : "default"}
                                    variant="outlined"
                                  />
                                </Box>
                                <Typography sx={{ fontSize: "0.83rem", fontWeight: 600, color: "var(--dv-ink, #1F1A1C)" }}>
                                  {coupon.titleFa}
                                </Typography>
                                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, fontSize: "0.78rem", color: "var(--dv-muted, #635B58)" }}>
                                  <span>{roleLabel}</span>
                                  <span>•</span>
                                  <span>{discountLabel}</span>
                                  <span>•</span>
                                  <span>مصرف: {usageLabel}</span>
                                  <span>•</span>
                                  <span>دامنه: {scopeLabel}</span>
                                </Box>
                              </Box>
                            );
                          })}
                        </Box>
                      )}
                    </Box>

                    {/* 2. Orders Using Issued Codes */}
                    <Box sx={{ pt: 2, borderTop: "1px solid var(--dv-sand, #E8E2DC)" }}>
                      <Typography sx={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--dv-navy, #3D1F2D)", mb: 1.2 }}>
                        سفارش‌های ثبت‌شده با کدهای شما ({formatFaNumber(ordersUsingIssuedCodes.length)})
                      </Typography>
                      {ordersUsingIssuedCodes.length === 0 ? (
                        <Typography sx={{ fontSize: "0.83rem", color: "var(--dv-muted, #635B58)" }}>
                          هنوز سفارشی با استفاده از کدهای صادرشده شما ثبت نشده است.
                        </Typography>
                      ) : (
                        <Box sx={{ display: "grid", gap: 1 }}>
                          {ordersUsingIssuedCodes.slice(0, 6).map((ord) => (
                            <Box
                              key={ord.id}
                              sx={{
                                p: 1.5,
                                borderRadius: "12px",
                                border: "1px solid var(--dv-sand, #E8E2DC)",
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 1,
                              }}
                            >
                              <Box>
                                <Typography sx={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-ink, #1F1A1C)" }}>
                                  سفارش <span dir="ltr">{ord.orderNumber || ord.id.slice(0, 8)}</span>
                                </Typography>
                                <Typography sx={{ fontSize: "0.78rem", color: "var(--dv-muted, #635B58)" }}>
                                  {new Date(ord.createdAt).toLocaleDateString("fa-IR")}
                                  {ord.status ? ` • وضعیت: ${ord.status}` : ""}
                                </Typography>
                              </Box>
                              <Box sx={{ textAlign: "left" }}>
                                {typeof ord.discountMinor === "number" && (
                                  <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-action, #5C2E42)" }}>
                                    تخفیف: {formatPriceMinor(ord.discountMinor)}
                                  </Typography>
                                )}
                                {typeof ord.totalMinor === "number" && (
                                  <Typography sx={{ fontSize: "0.76rem", color: "var(--dv-muted, #635B58)" }}>
                                    مبلغ سفارش: {formatPriceMinor(ord.totalMinor)}
                                  </Typography>
                                )}
                              </Box>
                            </Box>
                          ))}
                        </Box>
                      )}
                    </Box>

                    {/* 3. Recent Points Ledger */}
                    <Box sx={{ pt: 2, borderTop: "1px solid var(--dv-sand, #E8E2DC)" }}>
                      <Typography sx={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--dv-navy, #3D1F2D)", mb: 1.2 }}>
                        تاریخچه اخیر امتیازات ({formatFaNumber(ledgerItems.length)})
                      </Typography>
                      {ledgerItems.length === 0 ? (
                        <Typography sx={{ fontSize: "0.83rem", color: "var(--dv-muted, #635B58)" }}>
                          هنوز تراکنش امتیازی ثبت نشده است.
                        </Typography>
                      ) : (
                        <Box sx={{ display: "grid", gap: 1 }}>
                          {ledgerItems.slice(0, 8).map((entry) => {
                            const isPositive = entry.deltaPoints >= 0;
                            return (
                              <Box
                                key={entry.id}
                                sx={{
                                  p: 1.4,
                                  borderRadius: "12px",
                                  border: "1px solid var(--dv-sand, #E8E2DC)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 1.5,
                                }}
                              >
                                <Box>
                                  <Typography sx={{ fontSize: "0.83rem", fontWeight: 700, color: "var(--dv-ink, #1F1A1C)" }}>
                                    {entry.reason || "تغییر امتیاز"}
                                  </Typography>
                                  <Typography sx={{ fontSize: "0.77rem", color: "var(--dv-muted, #635B58)" }}>
                                    {entry.note ? `${entry.note} • ` : ""}
                                    {new Date(entry.createdAt).toLocaleDateString("fa-IR")}
                                  </Typography>
                                </Box>
                                <Chip
                                  size="small"
                                  dir="ltr"
                                  label={`${isPositive ? "+" : "-"}${formatFaNumber(Math.abs(entry.deltaPoints))}`}
                                  sx={{
                                    fontWeight: 800,
                                    bgcolor: isPositive ? "rgba(46, 125, 50, 0.12)" : "rgba(92, 46, 66, 0.10)",
                                    color: isPositive ? "#2e7d32" : "var(--dv-plum-deep, #3D1F2D)",
                                  }}
                                />
                              </Box>
                            );
                          })}
                        </Box>
                      )}
                    </Box>
                  </Box>
                );
              })()}
            </Card>

            {/* Interactive Points Calculator Card */}
            <Card
              sx={{
                mt: 5,
                p: { xs: 2.5, md: 3.5 },
                border: "1px solid var(--dv-sand, #E8E2DC)",
                background: "var(--dv-paper, #FFFFFF)",
              }}
            >
              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={3}
                sx={{ justifyContent: "space-between", alignItems: { xs: "stretch", md: "center" }, gap: 3 }}
              >
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: "var(--dv-navy, #3D1F2D)", mb: 0.5 }}>
                    شبیه‌ساز محاسبه امتیاز خرید
                  </Typography>
                  <Typography sx={{ fontSize: "0.88rem", color: "var(--dv-muted, #705649)", mb: 2 }}>
                    مبلغ خرید تخمینی:{" "}
                    <strong style={{ color: "var(--dv-action, #5C2E42)" }}>
                      {formatPriceMinor(purchaseAmountToman * 10)}
                    </strong>
                  </Typography>
                  <Slider
                    value={purchaseAmountToman}
                    min={500_000}
                    max={10_000_000}
                    step={500_000}
                    onChange={(_, val) => setPurchaseAmountToman(val as number)}
                    color="primary"
                    aria-label="مبلغ خرید تخمینی"
                  />
                </Box>

                <Box
                  sx={{
                    minWidth: { md: 260 },
                    p: 2.5,
                    borderRadius: "16px",
                    bgcolor: "var(--dv-rose-mist, #F6EFF2)",
                    border: "1px solid rgba(92, 46, 66, 0.16)",
                    textAlign: "center",
                  }}
                >
                  <Typography sx={{ fontSize: "0.82rem", color: "var(--dv-muted, #705649)", mb: 0.5 }}>
                    امتیاز تخمینی این خرید
                  </Typography>
                  <Typography sx={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--dv-action, #5C2E42)" }}>
                    +{formatFaNumber(simulatedEarnedPoints)} امتیاز
                  </Typography>
                </Box>
              </Stack>
            </Card>

          </MotionSection>
        </Container>

        {/* 6. FAQ SECTION ("سوالات متداول باشگاه") */}
        <Box sx={{ bgcolor: "var(--dv-surface, #F2EEE9)", py: { xs: 6, md: 8 } }}>
          <Container maxWidth="md">
            <MotionSection>
              <Typography
                variant="h2"
                sx={{
                  fontSize: { xs: "1.5rem", md: "1.9rem" },
                  color: "var(--dv-navy, #3D1F2D)",
                  textAlign: "center",
                  mb: 4,
                }}
              >
                سوالات متداول باشگاه
              </Typography>

              <Stack spacing={1.5}>
                {FAQS.map((item, idx) => (
                  <Accordion key={idx} defaultExpanded={idx === 0}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon color="primary" />}>
                      <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--dv-ink, #1F1A1C)" }}>
                        {item.q}
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography sx={{ fontSize: "0.88rem", color: "var(--dv-muted, #705649)", lineHeight: 1.8 }}>
                        {item.a}
                      </Typography>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Stack>
            </MotionSection>
          </Container>
        </Box>

        {/* Free Club Join Dialog */}
        <Dialog open={joinOpen} onClose={() => setJoinOpen(false)} fullWidth maxWidth="xs">
          <DialogTitle sx={{ fontWeight: 800 }}>عضویت رایگان در درماکلاب</DialogTitle>
          <DialogContent>
            <Typography sx={{ fontSize: "0.88rem", color: "text.secondary", mb: 2 }}>
              شماره موبایل خود را وارد کنید تا حساب باشگاه درماکلاب شما همگام‌سازی شود. در صورت داشتن کد معرف، ۵۰ امتیاز خوش‌آمدگویی نیز دریافت می‌کنید.
            </Typography>
            <Stack spacing={2}>
              <TextField
                fullWidth
                label="شماره موبایل"
                placeholder="09123456789"
                value={joinPhone}
                onChange={(e) => setJoinPhone(e.target.value)}
                dir="ltr"
              />
              <TextField
                fullWidth
                label="کد معرف (اختیاری)"
                placeholder="مثال: DL-123456"
                value={joinReferralCode}
                onChange={(e) => setJoinReferralCode(e.target.value)}
                dir="ltr"
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setJoinOpen(false)} color="inherit" sx={{ minHeight: 44 }} disabled={joinBusy}>
              انصراف
            </Button>
            <Button variant="contained" onClick={handleJoinSubmit} sx={{ minHeight: 44 }} disabled={joinBusy}>
              {joinBusy ? "در حال ثبت..." : "ثبت عضویت و همگام‌سازی"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Feedback Snackbar */}
        <Snackbar
          open={snack.open}
          autoHideDuration={4000}
          onClose={() => setSnack((s) => ({ ...s, open: false }))}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            severity={snack.severity}
            variant="filled"
            onClose={() => setSnack((s) => ({ ...s, open: false }))}
          >
            {snack.message}
          </Alert>
        </Snackbar>
      </Box>
    </MuiRtlThemeProvider>
  );
}
