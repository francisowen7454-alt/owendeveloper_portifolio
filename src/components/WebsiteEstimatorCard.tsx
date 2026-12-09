import { type ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ESTIMATOR_COPY,
  SMART_ESTIMATOR_COPY,
  type EstimatorIntegrationId,
} from '../data/estimatorData';
import {
  BUILDER_FLOW_COPY,
  LOOK_STYLE_PRESETS,
  SEARCHABLE_CATEGORIES,
  WEBSITE_FEATURES,
  formatTzsCompactRange,
  formatTzsRange,
  inferKeywordRequirements,
  type LookStyleId,
  type SearchableCategory,
  type WebsiteFeatureId,
} from '../data/estimatorBuilderData';
import { type LanguageCode } from '../data/translationTypes';
import { type ProjectTierEnum } from '../lib/firebase';
import { BudgetTierChart, resolveProjectTier } from './BudgetTierChart';

const OWNER_WHATSAPP_NUMBER = '255759237454';

interface WebsiteEstimatorCardProps {
  lang: LanguageCode;
  onBookEstimate: (topic: string) => void;
}

type BuilderStage = 'describe' | 'estimate';

type SmartAction =
  | { kind: 'feature'; featureId: WebsiteFeatureId; dbFloor?: number }
  | { kind: 'admin'; enable: boolean }
  | { kind: 'pages'; targetPages: number }
  | { kind: 'ai'; targetLevel: number }
  | { kind: 'domain' };

interface AdvisorRecommendation {
  key: string;
  label: string;
  reason: string;
  action: SmartAction;
}

const DEFAULT_CATEGORY_ID = 'retail-shop';
const DEFAULT_PAGES = 6;
const DEFAULT_FEATURES: WebsiteFeatureId[] = ['hero-about', 'catalog-shop', 'whatsapp-leads'];

// Dynamic pricing curves driven by real-time sliders
const PAGE_COMPLEXITY_COSTS = [0, 80, 170, 280, 420] as const; // Levels 1..5
const PAGE_COMPLEXITY_HOURS = [2, 5, 9, 14, 22] as const;
const DATABASE_COSTS = [0, 70, 160, 290, 440, 620] as const; // Levels 0..5
const DATABASE_HOURS = [0, 3, 6, 10, 16, 24] as const;
const AI_COSTS = [0, 60, 150, 260, 390, 560] as const; // Levels 0..5
const AI_HOURS = [0, 2, 5, 8, 13, 18] as const;

export function WebsiteEstimatorCard({ lang, onBookEstimate }: WebsiteEstimatorCardProps) {
  const cardTopRef = useRef<HTMLDivElement | null>(null);

  // Stage gating: 'describe' first -> reveals 'estimate' (Questions + 3 Sliders + USD/TZS + Save & WhatsApp)
  const [stage, setStage] = useState<BuilderStage>('describe');
  const [hasDescribed, setHasDescribed] = useState(false);

  // 1. Category Search & Custom Category
  const [categorySearch, setCategorySearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(DEFAULT_CATEGORY_ID);
  const [customCategory, setCustomCategory] = useState('');

  // 2. Client & Brand Identity
  const [clientName, setClientName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [brandMotto, setBrandMotto] = useState('');
  const [logoFileName, setLogoFileName] = useState<string | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [noLogoYet, setNoLogoYet] = useState(false);

  // 3. Features, Admin, Visual Style & Detailed Website Work Description (NO premature static prices)
  const [needsAdmin, setNeedsAdmin] = useState<boolean>(true);
  const [selectedFeatures, setSelectedFeatures] = useState<WebsiteFeatureId[]>(DEFAULT_FEATURES);
  const [lookStyle, setLookStyle] = useState<LookStyleId>('modern-clean');
  const [desiredLook, setDesiredLook] = useState('');
  const [desiredBehavior, setDesiredBehavior] = useState('');

  // Stage 2: Confirmation Questions + Real-Time Interactive Sliders
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [q1Confirm, setQ1Confirm] = useState(true);
  const [q2Confirm, setQ2Confirm] = useState(true);
  const [q3Confirm, setQ3Confirm] = useState(true);

  const [pageComplexity, setPageComplexity] = useState<number>(3); // 1..5
  const [databaseLevel, setDatabaseLevel] = useState<number>(3); // 0..5
  const [aiLevel, setAiLevel] = useState<number>(0); // 0..5
  const [pages, setPages] = useState<number>(DEFAULT_PAGES);
  const [includeCustomDomain, setIncludeCustomDomain] = useState<boolean>(true);
  const [includeMultilingual, setIncludeMultilingual] = useState<boolean>(false);

  const [isSaving, setIsSaving] = useState(false);
  const [savedSignature, setSavedSignature] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [describeValidationError, setDescribeValidationError] = useState(false);
  const [lastSyncedBriefSignature, setLastSyncedBriefSignature] = useState<string>('');
  const [resyncedNotice, setResyncedNotice] = useState(false);

  const clientNameInputRef = useRef<HTMLInputElement | null>(null);
  const brandNameInputRef = useRef<HTMLInputElement | null>(null);
  const behaviorInputRef = useRef<HTMLTextAreaElement | null>(null);
  const analyzeTimerRef = useRef<number | null>(null);
  const resyncTimerRef = useRef<number | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const copy = ESTIMATOR_COPY[lang] ?? ESTIMATOR_COPY.en;
  const smart = SMART_ESTIMATOR_COPY[lang] ?? SMART_ESTIMATOR_COPY.en;
  const builder = BUILDER_FLOW_COPY[lang] ?? BUILDER_FLOW_COPY.en;

  useEffect(() => {
    return () => {
      if (analyzeTimerRef.current) {
        window.clearTimeout(analyzeTimerRef.current);
      }
      if (resyncTimerRef.current) {
        window.clearTimeout(resyncTimerRef.current);
      }
      if (logoPreviewUrl) {
        URL.revokeObjectURL(logoPreviewUrl);
      }
    };
  }, [logoPreviewUrl]);

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return SEARCHABLE_CATEGORIES;
    return SEARCHABLE_CATEGORIES.filter((cat) => {
      const enMatch = cat.labels.en.toLowerCase().includes(q);
      const swMatch = cat.labels.sw.toLowerCase().includes(q);
      const kwMatch = cat.keywords.some((kw) => kw.toLowerCase().includes(q));
      return enMatch || swMatch || kwMatch;
    });
  }, [categorySearch]);

  const activePresetCategory: SearchableCategory | null =
    selectedCategoryId
      ? SEARCHABLE_CATEGORIES.find((c) => c.id === selectedCategoryId) ?? null
      : null;

  const activeCategoryLabel = customCategory.trim()
    ? customCategory.trim()
    : activePresetCategory
      ? lang === 'sw'
        ? activePresetCategory.labels.sw
        : activePresetCategory.labels.en
      : builder.customCategoryPlaceholder;

  const briefSignature = `${selectedCategoryId ?? ''}|${customCategory.trim()}|${lookStyle}|${desiredLook.trim()}|${desiredBehavior.trim()}|${noLogoYet}`;

  const seedSlidersFromDescription = (syncSelections = true, showNotice = false) => {
    const combinedNotes = `${desiredBehavior} ${desiredLook} ${customCategory}`;
    const keywords = inferKeywordRequirements(combinedNotes);
    const baseCategoryPages = activePresetCategory?.recommendedPages ?? DEFAULT_PAGES;

    let effectiveFeatures = selectedFeatures;
    let effectiveAdmin = needsAdmin;

    if (syncSelections) {
      const derivedFeatures = new Set<WebsiteFeatureId>(
        activePresetCategory?.defaultFeatures ?? DEFAULT_FEATURES,
      );
      if (keywords.mentionsPayment) derivedFeatures.add('online-payments');
      if (keywords.mentionsBooking) derivedFeatures.add('booking-calendar');
      if (keywords.mentionsAccounts) derivedFeatures.add('user-accounts');
      if (keywords.mentionsBlog) derivedFeatures.add('blog-news');
      if (keywords.mentionsGallery) derivedFeatures.add('gallery-portfolio');
      if (keywords.mentionsWhatsapp) derivedFeatures.add('whatsapp-leads');

      effectiveFeatures = Array.from(derivedFeatures);
      effectiveAdmin = Boolean(
        activePresetCategory?.recommendAdmin ||
          keywords.mentionsAdmin ||
          keywords.mentionsPayment ||
          keywords.mentionsBooking,
      );
      setSelectedFeatures(effectiveFeatures);
      setNeedsAdmin(effectiveAdmin);
      setIncludeMultilingual(keywords.mentionsMultilingual);
    }

    const derivedPages =
      keywords.explicitPageCount ??
      Math.min(30, Math.max(baseCategoryPages, effectiveFeatures.length + 2));
    setPages(derivedPages);

    // Page Complexity (1..5) derived from lookStyle, features count, pages & advanced UI keywords
    let complexity = 2;
    if (
      derivedPages >= 7 ||
      effectiveFeatures.length >= 4 ||
      lookStyle === 'bold-corporate' ||
      lookStyle === 'luxury-editorial' ||
      keywords.mentionsAdvancedUi
    ) {
      complexity = 3;
    }
    if (
      derivedPages >= 10 ||
      effectiveFeatures.length >= 5 ||
      (lookStyle === 'luxury-editorial' && keywords.mentionsAdvancedUi)
    ) {
      complexity = 4;
    }
    if (derivedPages >= 15 || (effectiveFeatures.length >= 6 && keywords.mentionsAdvancedUi)) {
      complexity = 5;
    }
    if (
      derivedPages <= 3 &&
      effectiveFeatures.length <= 2 &&
      lookStyle === 'modern-clean' &&
      !keywords.mentionsAdvancedUi
    ) {
      complexity = 1;
    }
    setPageComplexity(complexity);

    // Database Features (0..5)
    let db = 0;
    if (effectiveFeatures.includes('whatsapp-leads') || effectiveFeatures.includes('blog-news')) {
      db = 1;
    }
    if (effectiveFeatures.includes('catalog-shop') || effectiveFeatures.includes('gallery-portfolio')) {
      db = Math.max(db, 2);
    }
    if (effectiveAdmin || keywords.mentionsAdmin) {
      db = Math.max(db, 3);
    }
    if (
      effectiveFeatures.includes('online-payments') ||
      effectiveFeatures.includes('booking-calendar') ||
      effectiveFeatures.includes('user-accounts') ||
      keywords.mentionsPayment ||
      keywords.mentionsBooking ||
      keywords.mentionsAccounts
    ) {
      db = Math.max(db, 4);
    }
    if (
      effectiveAdmin &&
      (effectiveFeatures.includes('online-payments') || keywords.mentionsPayment) &&
      (effectiveFeatures.includes('user-accounts') || effectiveFeatures.includes('booking-calendar'))
    ) {
      db = 5;
    }
    setDatabaseLevel(db);

    // AI Integration (0..5)
    let ai = 0;
    if (keywords.mentionsAi) {
      ai = /\b(chatbot|assistant|swahili|automate|automation|gemini)\b/i.test(combinedNotes) ? 4 : 3;
    } else if (noLogoYet) {
      ai = 1;
    }
    setAiLevel(ai);
    setLastSyncedBriefSignature(briefSignature);

    if (showNotice) {
      setResyncedNotice(true);
      if (resyncTimerRef.current) {
        window.clearTimeout(resyncTimerRef.current);
      }
      resyncTimerRef.current = window.setTimeout(() => {
        setResyncedNotice(false);
      }, 2200);
    }
  };

  const handleSelectPresetCategory = (cat: SearchableCategory) => {
    setSelectedCategoryId(cat.id);
    setCustomCategory('');
    setPages(cat.recommendedPages);
    setSelectedFeatures(cat.defaultFeatures);
    setNeedsAdmin(cat.recommendAdmin);
    setSavedSignature(null);
  };

  const handleUseCustomCategory = (value: string) => {
    setCustomCategory(value);
    if (value.trim()) {
      setSelectedCategoryId(null);
    }
    setSavedSignature(null);
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (logoPreviewUrl) {
      URL.revokeObjectURL(logoPreviewUrl);
    }
    setLogoPreviewUrl(URL.createObjectURL(file));
    setLogoFileName(file.name);
    setNoLogoYet(false);
    setSavedSignature(null);
  };

  const handleRemoveLogo = () => {
    if (logoPreviewUrl) {
      URL.revokeObjectURL(logoPreviewUrl);
    }
    setLogoPreviewUrl(null);
    setLogoFileName(null);
    if (logoInputRef.current) {
      logoInputRef.current.value = '';
    }
    setSavedSignature(null);
  };

  const toggleFeature = (featureId: WebsiteFeatureId) => {
    setSelectedFeatures((prev) => {
      const exists = prev.includes(featureId);
      const next = exists ? prev.filter((id) => id !== featureId) : [...prev, featureId];
      if (!exists) {
        if (
          featureId === 'online-payments' ||
          featureId === 'booking-calendar' ||
          featureId === 'user-accounts'
        ) {
          setDatabaseLevel((d) => Math.max(d, 4));
        } else if (featureId === 'catalog-shop') {
          setDatabaseLevel((d) => Math.max(d, 2));
        }
        if (next.length >= 5) {
          setPageComplexity((p) => Math.max(p, 3));
        }
      }
      return next;
    });
    setSavedSignature(null);
  };

  const handleAdminToggle = (enable: boolean) => {
    setNeedsAdmin(enable);
    if (enable) {
      setDatabaseLevel((d) => Math.max(d, 3));
    } else if (
      !selectedFeatures.includes('online-payments') &&
      !selectedFeatures.includes('booking-calendar') &&
      !selectedFeatures.includes('user-accounts')
    ) {
      setDatabaseLevel((d) => Math.min(d, selectedFeatures.includes('catalog-shop') ? 2 : 1));
    }
    setSavedSignature(null);
  };

  const handleReset = () => {
    setStage('describe');
    setHasDescribed(false);
    setCategorySearch('');
    setSelectedCategoryId(DEFAULT_CATEGORY_ID);
    setCustomCategory('');
    setClientName('');
    setBrandName('');
    setBrandMotto('');
    handleRemoveLogo();
    setNoLogoYet(false);
    setNeedsAdmin(true);
    setSelectedFeatures(DEFAULT_FEATURES);
    setLookStyle('modern-clean');
    setDesiredLook('');
    setDesiredBehavior('');
    setPages(DEFAULT_PAGES);
    setPageComplexity(3);
    setDatabaseLevel(3);
    setAiLevel(0);
    setIncludeCustomDomain(true);
    setIncludeMultilingual(false);
    setIsAnalyzing(false);
    setQ1Confirm(true);
    setQ2Confirm(true);
    setQ3Confirm(true);
    setSavedSignature(null);
    setSaveError(null);
    setDescribeValidationError(false);
    setLastSyncedBriefSignature('');
    setResyncedNotice(false);
  };

  const canAdvanceToEstimate =
    clientName.trim().length > 0 &&
    brandName.trim().length > 0 &&
    (desiredBehavior.trim().length > 0 || desiredLook.trim().length > 0);

  const handleFinishDescription = () => {
    if (!canAdvanceToEstimate) {
      setDescribeValidationError(true);
      if (!clientName.trim()) {
        clientNameInputRef.current?.focus();
      } else if (!brandName.trim()) {
        brandNameInputRef.current?.focus();
      } else {
        behaviorInputRef.current?.focus();
      }
      return;
    }

    setDescribeValidationError(false);
    if (!hasDescribed || lastSyncedBriefSignature !== briefSignature) {
      seedSlidersFromDescription(true, false);
      setHasDescribed(true);
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setStage('estimate');
    cardTopRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });

    if (!prefersReducedMotion) {
      setIsAnalyzing(true);
      if (analyzeTimerRef.current) window.clearTimeout(analyzeTimerRef.current);
      analyzeTimerRef.current = window.setTimeout(() => {
        setIsAnalyzing(false);
      }, 380);
    }
  };

  // Real-Time Dynamic Pricing Engine driven exclusively by Sliders + Category + Pages + Confirmation
  const mappedWebsiteTypeId = activePresetCategory?.mappedWebsiteType ?? 'corporate';
  const categoryMultiplier = activePresetCategory?.costMultiplier ?? 1.05;
  const categoryExtraHours = activePresetCategory?.extraHours ?? 2;

  const complexityUsd = PAGE_COMPLEXITY_COSTS[Math.min(4, Math.max(0, pageComplexity - 1))];
  const databaseUsd = DATABASE_COSTS[Math.min(5, Math.max(0, databaseLevel))];
  const aiUsd = AI_COSTS[Math.min(5, Math.max(0, aiLevel))];

  const domainUsd = includeCustomDomain ? 40 : 0;
  const multilingualUsd = includeMultilingual ? 120 : 0;
  const q1Adjustment = q1Confirm ? 0 : -40;
  const q3Adjustment = q3Confirm ? 0 : -20;

  const rawCost =
    (150 + pages * 25 + complexityUsd + databaseUsd + aiUsd + domainUsd + multilingualUsd) *
      categoryMultiplier +
    q1Adjustment +
    q3Adjustment;

  const baseCost = Math.max(200, Math.round(rawCost / 10) * 10);
  const budgetMin = Math.round((baseCost * 0.9) / 10) * 10;
  const budgetMax = Math.round((baseCost * 1.15) / 10) * 10;
  const budgetUsdRange = `$${budgetMin.toLocaleString('en-US')} – $${budgetMax.toLocaleString('en-US')}`;
  const budgetTzsRange = formatTzsRange(budgetMin, budgetMax);
  const budgetTzsCompact = formatTzsCompactRange(budgetMin, budgetMax);
  // Kept <= 80 chars for Firestore rule bounds
  const combinedBudgetForDb = `${budgetUsdRange} | ${budgetTzsCompact}`;

  const totalHours =
    8 +
    categoryExtraHours +
    pages * 1.5 +
    PAGE_COMPLEXITY_HOURS[Math.min(4, Math.max(0, pageComplexity - 1))] +
    DATABASE_HOURS[Math.min(5, Math.max(0, databaseLevel))] +
    AI_HOURS[Math.min(5, Math.max(0, aiLevel))] +
    (includeMultilingual ? 6 : 0);

  const estimatedDays = Math.ceil(totalHours / 8);

  let estimatedTime = copy.timeUnits.enterprise;
  if (totalHours <= 18) {
    estimatedTime = copy.timeUnits.fast;
  } else if (estimatedDays <= 3) {
    estimatedTime = copy.timeUnits.short;
  } else if (estimatedDays <= 5) {
    estimatedTime = copy.timeUnits.medium;
  } else if (estimatedDays <= 8) {
    estimatedTime = copy.timeUnits.extended;
  }

  const websiteSizeLabel =
    pages <= 4 && pageComplexity <= 2
      ? builder.sizeCompact
      : pages >= 10 || pageComplexity >= 4 || databaseLevel >= 4
        ? builder.sizeLarge
        : builder.sizeStandard;

  const functionalityLevelLabel =
    databaseLevel >= 3 || needsAdmin
      ? builder.funcFullSystem
      : databaseLevel >= 1 || pageComplexity >= 3
        ? builder.funcInteractive
        : builder.funcShowcase;

  const pageUnit = pages === 1 ? copy.pagesUnitSingular : copy.pagesUnitPlural;
  const selectedFeatureMeta = WEBSITE_FEATURES.filter((f) => selectedFeatures.includes(f.id));
  const selectedFeatureLabels = selectedFeatureMeta.map((f) => f.labels[lang] ?? f.labels.en);

  const lookPresetLabel =
    LOOK_STYLE_PRESETS.find((p) => p.id === lookStyle)?.[lang === 'sw' ? 'sw' : 'en'] ??
    'Modern & Clean';

  const sliderSummaryShort = `Complexity ${pageComplexity}/5 · DB ${databaseLevel}/5 · AI ${aiLevel}/5`;
  const scopeText = `${activeCategoryLabel} · ${websiteSizeLabel} (${pages} ${pageUnit}) · ${sliderSummaryShort}`;

  const activeTierKey = resolveProjectTier(baseCost);
  const activeTierLabel = copy.tierChart.tierNames[activeTierKey];
  const projectTierEnum: ProjectTierEnum =
    activeTierKey === 'mvp' ? 'MVP' : activeTierKey === 'growth' ? 'Growth' : 'Enterprise';

  // Smart System Recommendations: Add & Trim suggestions synchronized with sliders
  const { addRecommendations, trimRecommendations } = useMemo(() => {
    const adds: AdvisorRecommendation[] = [];
    const trims: AdvisorRecommendation[] = [];
    const keywords = inferKeywordRequirements(
      `${desiredBehavior} ${desiredLook} ${customCategory}`,
    );

    if (
      (keywords.mentionsPayment ||
        mappedWebsiteTypeId === 'ecommerce' ||
        selectedCategoryId === 'retail-shop') &&
      !selectedFeatures.includes('online-payments') &&
      q1Confirm
    ) {
      adds.push({
        key: 'add-online-payments',
        label:
          WEBSITE_FEATURES.find((f) => f.id === 'online-payments')?.labels[lang] ?? 'Online Payments',
        reason: keywords.mentionsPayment
          ? builder.extraRecs.addOnlinePaymentsFromNotes
          : smart.recMessages.addEcommerceForRetail,
        action: { kind: 'feature', featureId: 'online-payments', dbFloor: 4 },
      });
    }

    if (
      (keywords.mentionsBooking || mappedWebsiteTypeId === 'booking') &&
      !selectedFeatures.includes('booking-calendar') &&
      q1Confirm
    ) {
      adds.push({
        key: 'add-booking',
        label:
          WEBSITE_FEATURES.find((f) => f.id === 'booking-calendar')?.labels[lang] ??
          'Booking Calendar',
        reason: builder.extraRecs.addBookingFromNotes,
        action: { kind: 'feature', featureId: 'booking-calendar', dbFloor: 4 },
      });
    }

    if (
      (!needsAdmin || databaseLevel < 3) &&
      (keywords.mentionsAdmin ||
        selectedFeatures.includes('catalog-shop') ||
        selectedFeatures.includes('online-payments') ||
        pages >= 8)
    ) {
      adds.push({
        key: 'add-admin',
        label: builder.adminYesTitle,
        reason: builder.extraRecs.addAdminForScale,
        action: { kind: 'admin', enable: true },
      });
    }

    if (!includeCustomDomain) {
      adds.push({
        key: 'add-domain',
        label: copy.integrations['custom-domain'].label,
        reason: smart.recMessages.addCustomDomain,
        action: { kind: 'domain' },
      });
    }

    if ((noLogoYet || keywords.mentionsAi) && aiLevel === 0) {
      adds.push({
        key: 'add-ai-boost',
        label: builder.aiIntegrationLabel,
        reason: builder.extraRecs.brandLogoStarterTip,
        action: { kind: 'ai', targetLevel: keywords.mentionsAi ? 3 : 1 },
      });
    }

    // Trim recommendations
    const idealMaxPages = (activePresetCategory?.recommendedPages ?? 6) + 4;
    if (pages > idealMaxPages) {
      trims.push({
        key: 'trim-pages',
        label: `${pages} → ${activePresetCategory?.recommendedPages ?? 6} ${copy.pagesUnitPlural}`,
        reason: smart.recMessages.trimExcessPages,
        action: { kind: 'pages', targetPages: activePresetCategory?.recommendedPages ?? 6 },
      });
    }

    if (
      needsAdmin &&
      pages <= 4 &&
      databaseLevel >= 3 &&
      !selectedFeatures.includes('online-payments') &&
      !selectedFeatures.includes('catalog-shop') &&
      !keywords.mentionsAdmin
    ) {
      trims.push({
        key: 'trim-admin',
        label: builder.adminYesTitle,
        reason: builder.extraRecs.trimAdminForSimple,
        action: { kind: 'admin', enable: false },
      });
    }

    if (
      selectedFeatures.includes('user-accounts') &&
      !keywords.mentionsAccounts &&
      mappedWebsiteTypeId !== 'saas' &&
      mappedWebsiteTypeId !== 'ngo-school'
    ) {
      trims.push({
        key: 'trim-accounts',
        label:
          WEBSITE_FEATURES.find((f) => f.id === 'user-accounts')?.labels[lang] ?? 'User Accounts',
        reason: builder.extraRecs.trimUserAccountsForSimple,
        action: { kind: 'feature', featureId: 'user-accounts' },
      });
    }

    return {
      addRecommendations: adds.slice(0, 3),
      trimRecommendations: trims.slice(0, 3),
    };
  }, [
    desiredBehavior,
    desiredLook,
    customCategory,
    mappedWebsiteTypeId,
    selectedCategoryId,
    selectedFeatures,
    q1Confirm,
    needsAdmin,
    databaseLevel,
    aiLevel,
    includeCustomDomain,
    noLogoYet,
    pages,
    activePresetCategory,
    lang,
    builder.extraRecs,
    builder.adminYesTitle,
    builder.aiIntegrationLabel,
    smart.recMessages,
    copy.integrations,
    copy.pagesUnitPlural,
  ]);

  const applySmartAction = (action: SmartAction, mode: 'add' | 'trim') => {
    if (action.kind === 'feature') {
      if (mode === 'add') {
        setSelectedFeatures((prev) =>
          prev.includes(action.featureId) ? prev : [...prev, action.featureId],
        );
        if (action.dbFloor) {
          setDatabaseLevel((prev) => Math.max(prev, action.dbFloor ?? prev));
        }
      } else {
        setSelectedFeatures((prev) => prev.filter((id) => id !== action.featureId));
      }
    } else if (action.kind === 'admin') {
      setNeedsAdmin(action.enable);
      if (action.enable) {
        setDatabaseLevel((prev) => Math.max(prev, 3));
      } else {
        setDatabaseLevel((prev) => Math.min(prev, 1));
      }
    } else if (action.kind === 'pages') {
      setPages(action.targetPages);
    } else if (action.kind === 'ai') {
      setAiLevel(action.targetLevel);
    } else if (action.kind === 'domain') {
      setIncludeCustomDomain(true);
    }
    setSavedSignature(null);
  };

  const logoStatusText = logoFileName
    ? `Logo uploaded (${logoFileName})`
    : noLogoYet
      ? 'No logo yet'
      : 'Logo optional';

  const answersSummary = [
    `Brand: ${brandName.trim() || '-'}`,
    brandMotto.trim() ? `Motto: "${brandMotto.trim()}"` : '',
    logoStatusText,
    `Admin: ${needsAdmin ? 'YES' : 'NO'}`,
    `Sliders: ${sliderSummaryShort}`,
    `Style: ${lookPresetLabel}${desiredLook.trim() ? ` (${desiredLook.trim()})` : ''}`,
    desiredBehavior.trim() ? `How it works: ${desiredBehavior.trim()}` : '',
    `Confirm: Q1=${q1Confirm ? 'Yes' : 'Simple'}, Q2=${q2Confirm ? 'Yes' : 'Simple'}, Q3=${q3Confirm ? 'Yes' : 'Simple'}`,
  ]
    .filter(Boolean)
    .join(' | ');

  const recommendationsSummary = [
    addRecommendations.length > 0
      ? `Add: ${addRecommendations.map((r) => r.label).join(', ')}`
      : `Add: ${smart.noAddNeeded}`,
    trimRecommendations.length > 0
      ? `Trim: ${trimRecommendations.map((r) => r.label).join(', ')}`
      : `Trim: ${smart.noTrimNeeded}`,
  ].join(' | ');

  const combinedModulesForDb = [
    `Page Complexity ${pageComplexity}/5`,
    `Database ${databaseLevel}/5`,
    aiLevel > 0 ? `AI ${aiLevel}/5` : '',
    needsAdmin ? 'Admin Panel' : '',
    ...selectedFeatureLabels,
  ]
    .filter(Boolean)
    .slice(0, 6);

  const currentSignature = `${clientName.trim()}|${brandName.trim()}|${brandMotto.trim()}|${activeCategoryLabel}|${needsAdmin}|${pages}|${pageComplexity}|${databaseLevel}|${aiLevel}|${includeCustomDomain}|${includeMultilingual}|${selectedFeatures.join(',')}|${budgetUsdRange}`;
  const isFormValid = clientName.trim().length > 0 && brandName.trim().length > 0;
  const isSavedCurrent = savedSignature === currentSignature;

  const whatsappMessage = [
    `Habari Owen! Nahitaji huduma ya Website Generation:`,
    ``,
    `*Jina la Mteja:* ${clientName.trim() || '-'}`,
    `*Jina la Brand / Website:* ${brandName.trim() || '-'}`,
    brandMotto.trim() ? `*Motto wa Brand:* "${brandMotto.trim()}"` : null,
    `*Hali ya Logo:* ${logoStatusText}`,
    `*Category:* ${activeCategoryLabel}`,
    `*Sehemu ya Admin:* ${needsAdmin ? 'Ndiyo (Inahitajika)' : 'Hapana'}`,
    `*Vitu Vinavyohitajika:* ${selectedFeatureLabels.join(', ') || copy.noIntegrationsSelected}`,
    `*Muonekano:* ${lookPresetLabel}${desiredLook.trim() ? ` - ${desiredLook.trim()}` : ''}`,
    desiredBehavior.trim() ? `*Kazi & Namna Itakavyofanya Kazi:* ${desiredBehavior.trim()}` : null,
    ``,
    `*Vipimo vya Sliders:*`,
    `• Page Complexity: ${builder.pageComplexityLevels[pageComplexity - 1]}`,
    `• Database Features: ${builder.databaseFeaturesLevels[databaseLevel]}`,
    `• AI Integration: ${builder.aiIntegrationLevels[aiLevel]}`,
    `• Idadi ya Kurasa: ${pages} ${pageUnit}`,
    ``,
    `*Mapendekezo ya Mfumo:* ${recommendationsSummary}`,
    `*Daraja la Mradi:* ${activeTierLabel}`,
    `*Muda wa Mfumo:* ${estimatedTime}`,
    `*Bei ya Mfumo (USD):* ${budgetUsdRange}`,
    `*Bei ya Mfumo (Tsh):* ${budgetTzsRange}`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  const whatsappUrl = `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

  const persistRequest = async () => {
    if (!isFormValid) {
      setStage('describe');
      setDescribeValidationError(true);
      return false;
    }

    if (isSavedCurrent || isSaving) return true;

    setSaveError(null);
    setIsSaving(true);
    try {
      const { submitClientRequest } = await import('../lib/firebase');
      await submitClientRequest({
        clientName: clientName.trim(),
        websiteName: brandName.trim(),
        businessType: activeCategoryLabel,
        websiteType: `${websiteSizeLabel} · ${sliderSummaryShort}`,
        pages,
        integrations: combinedModulesForDb,
        answersSummary,
        recommendationsSummary,
        projectTier: projectTierEnum,
        estimatedBudget: combinedBudgetForDb,
        estimatedTime,
      });
      setSavedSignature(currentSignature);
      return true;
    } catch (error) {
      console.error('Failed to save client request:', error);
      setSaveError(
        lang === 'sw'
          ? 'Imeshindwa kuhifadhi kwenye mfumo, lakini bado unaweza kutuma WhatsApp.'
          : 'Could not save to cloud dashboard, but you can still send via WhatsApp.',
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleBookClick = () => {
    onBookEstimate(
      `${brandName.trim() || copy.title} (${activeCategoryLabel}): [${activeTierLabel}] ${budgetUsdRange} (${budgetTzsCompact}) · ${estimatedTime}`,
    );
  };

  const customQueryTrimmed = categorySearch.trim();
  const showCustomQueryShortcut =
    customQueryTrimmed.length > 0 &&
    !filteredCategories.some(
      (cat) =>
        cat.labels.en.toLowerCase() === customQueryTrimmed.toLowerCase() ||
        cat.labels.sw.toLowerCase() === customQueryTrimmed.toLowerCase(),
    );

  // Kept for TypeScript clean imports if needed elsewhere
  const _integrationRef: EstimatorIntegrationId = 'custom-domain';
  void _integrationRef;

  return (
    <div
      ref={cardTopRef}
      className="p-gutter-lg md:p-gutter-xl rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-sm flex flex-col gap-gutter-xl"
      aria-labelledby="estimator-heading"
    >
      {/* Header + 2-Stage Navigation */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-[12px] leading-[16px] text-primary uppercase tracking-wider">
            {copy.kicker}
          </span>
          <h3
            id="estimator-heading"
            className="font-headline text-[22px] leading-[28px] md:text-[28px] md:leading-[34px] font-bold text-on-surface"
          >
            {copy.title}
          </h3>
          <p className="font-body text-[14px] md:text-[15px] leading-[22px] text-on-surface-variant max-w-prose">
            {copy.subtitle}
          </p>
        </div>

        {/* Sequential Stage Tabs */}
        <div
          className="inline-flex flex-wrap items-center gap-gutter-xs p-1 rounded-xl bg-surface-container-low border border-outline-variant self-start lg:self-auto"
          role="tablist"
          aria-label="Website specification stages"
        >
          <button
            type="button"
            role="tab"
            aria-selected={stage === 'describe'}
            onClick={() => setStage('describe')}
            className={`px-3 py-2 rounded-lg font-label text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              stage === 'describe'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {builder.stage1Tab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stage === 'estimate'}
            onClick={() => {
              if (stage === 'describe') {
                handleFinishDescription();
              } else {
                setStage('estimate');
              }
            }}
            className={`px-3 py-2 rounded-lg font-label text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              stage === 'estimate'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {builder.stage2Tab}
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* STAGE 1: DESCRIBE WEBSITE, CATEGORY, BRAND, FEATURES & HOW IT WORKS   */}
      {/* ===================================================================== */}
      {stage === 'describe' && (
        <div className="flex flex-col gap-gutter-xl">
          {/* 1. Searchable Categories + Custom Category */}
          <div className="flex flex-col gap-gutter-md p-gutter-md md:p-gutter-lg rounded-xl bg-surface-container-low border border-outline-variant">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-headline text-[16px] leading-[22px] font-semibold text-on-surface">
                {builder.stepCategoryTitle}
              </span>
              <span className="font-mono text-[12px] text-primary">
                {builder.selectedCategoryLabel}: <strong>{activeCategoryLabel}</strong>
              </span>
            </div>

            <div className="relative">
              <span
                className="material-symbols-outlined text-[19px] text-on-surface-variant absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder={builder.categorySearchPlaceholder}
                aria-label={builder.stepCategoryTitle}
                className="w-full ps-10 pe-4 py-2.5 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-[14px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            {showCustomQueryShortcut && (
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-surface-container-lowest border border-primary/50">
                <span className="font-body text-[13px] text-on-surface-variant">
                  {filteredCategories.length === 0
                    ? builder.noMatchesNotice
                    : `${filteredCategories.length} ${builder.categoryCountHint}`}
                </span>
                <button
                  type="button"
                  onClick={() => handleUseCustomCategory(customQueryTrimmed)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-[12px] font-medium hover:bg-primary-container cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    add
                  </span>
                  <span>
                    {builder.useCustomCategoryBtn} &ldquo;{customQueryTrimmed}&rdquo;
                  </span>
                </button>
              </div>
            )}

            {filteredCategories.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-xs sm:gap-gutter-sm">
                {filteredCategories.map((cat) => {
                  const isSelected = !customCategory.trim() && selectedCategoryId === cat.id;
                  const label = lang === 'sw' ? cat.labels.sw : cat.labels.en;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectPresetCategory(cat)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-start transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:border-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[17px] shrink-0" aria-hidden="true">
                        {cat.icon}
                      </span>
                      <span className="font-label text-[12px] leading-[16px] font-medium line-clamp-2">
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <label className="flex flex-col gap-1 pt-1">
              <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                {builder.customCategoryInputLabel}
              </span>
              <input
                type="text"
                value={customCategory}
                onChange={(e) => handleUseCustomCategory(e.target.value)}
                placeholder={builder.customCategoryPlaceholder}
                className="px-3 py-2 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-[13px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
          </div>

          {/* 2. Client Name, Brand Name, Motto & Logo */}
          <div className="flex flex-col gap-gutter-md p-gutter-md md:p-gutter-lg rounded-xl bg-surface-container-low border border-outline-variant">
            <span className="font-headline text-[16px] leading-[22px] font-semibold text-on-surface">
              {builder.stepBrandTitle}
            </span>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface">
                  {smart.clientNameLabel} <span className="text-primary">*</span>
                </span>
                <input
                  ref={clientNameInputRef}
                  type="text"
                  value={clientName}
                  onChange={(e) => {
                    setClientName(e.target.value);
                    if (describeValidationError) setDescribeValidationError(false);
                    setSavedSignature(null);
                  }}
                  placeholder={smart.clientNamePlaceholder}
                  className="px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-[14px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface">
                  {builder.brandNameLabel} <span className="text-primary">*</span>
                </span>
                <input
                  ref={brandNameInputRef}
                  type="text"
                  value={brandName}
                  onChange={(e) => {
                    setBrandName(e.target.value);
                    if (describeValidationError) setDescribeValidationError(false);
                    setSavedSignature(null);
                  }}
                  placeholder={builder.brandNamePlaceholder}
                  className="px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-[14px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface">
                  {builder.brandMottoLabel}
                </span>
                <input
                  type="text"
                  value={brandMotto}
                  onChange={(e) => {
                    setBrandMotto(e.target.value);
                    setSavedSignature(null);
                  }}
                  placeholder={builder.brandMottoPlaceholder}
                  className="px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-[14px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md p-gutter-md rounded-xl bg-surface-container-lowest border border-outline-variant">
              <div className="flex items-center gap-gutter-md min-w-0">
                {logoPreviewUrl ? (
                  <img
                    src={logoPreviewUrl}
                    alt={brandName || 'Uploaded brand logo'}
                    className="w-14 h-14 rounded-xl object-contain bg-surface border border-outline-variant p-1 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary font-headline font-bold text-[18px] shrink-0">
                    {brandName.trim() ? brandName.trim().slice(0, 2).toUpperCase() : 'LOGO'}
                  </div>
                )}

                <div className="flex flex-col min-w-0">
                  <span className="font-label text-[12px] font-medium text-on-surface">
                    {builder.logoSectionLabel}
                  </span>
                  <span className="font-body text-[13px] text-on-surface-variant truncate">
                    {brandName.trim() || builder.brandNamePlaceholder}
                    {brandMotto.trim() ? ` — “${brandMotto.trim()}”` : ''}
                  </span>
                  <span className="font-mono text-[11px] text-on-surface-variant/80">
                    {logoFileName ? logoFileName : builder.logoHint}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-xs shrink-0">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="sr-only"
                  id="brand-logo-upload"
                />
                <label
                  htmlFor="brand-logo-upload"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-on-primary font-label text-[12px] font-medium hover:bg-primary-container cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    upload_file
                  </span>
                  <span>{logoPreviewUrl ? builder.logoChangeBtn : builder.logoUploadBtn}</span>
                </label>

                {logoPreviewUrl ? (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface font-label text-[12px] font-medium hover:border-primary cursor-pointer whitespace-nowrap"
                  >
                    {builder.logoRemoveBtn}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setNoLogoYet((prev) => !prev);
                      setSavedSignature(null);
                    }}
                    aria-pressed={noLogoYet}
                    className={`px-3 py-2 rounded-lg border font-label text-[12px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
                      noLogoYet
                        ? 'bg-secondary text-on-secondary border-secondary'
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:border-primary'
                    }`}
                  >
                    {builder.noLogoToggleLabel}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 3. How Your Website Should Look & Work (Before Feature Questions & Cost Sliders) */}
          <div className="flex flex-col gap-gutter-md p-gutter-md md:p-gutter-lg rounded-xl bg-surface-container-low border border-outline-variant">
            <span className="font-headline text-[16px] leading-[22px] font-semibold text-on-surface">
              {builder.stepRequirementsTitle}
            </span>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-headline text-[14px] leading-[20px] font-semibold text-on-surface">
                {builder.lookStyleLabel}
              </span>
              <div className="flex flex-wrap gap-gutter-xs">
                {LOOK_STYLE_PRESETS.map((preset) => {
                  const active = lookStyle === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setLookStyle(preset.id);
                        setSavedSignature(null);
                      }}
                      className={`px-3 py-1.5 rounded-lg border font-label text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:border-primary'
                      }`}
                    >
                      {lang === 'sw' ? preset.sw : preset.en}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md pt-1">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface">
                    {builder.desiredLookLabel}
                  </span>
                  <textarea
                    rows={3}
                    value={desiredLook}
                    onChange={(e) => {
                      setDesiredLook(e.target.value);
                      if (describeValidationError) setDescribeValidationError(false);
                      setSavedSignature(null);
                    }}
                    placeholder={builder.desiredLookPlaceholder}
                    className="px-3 py-2.5 rounded-xl border border-outline-variant bg-surface text-on-surface font-body text-[13px] leading-[20px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface">
                    {builder.desiredBehaviorLabel} <span className="text-primary">*</span>
                  </span>
                  <textarea
                    ref={behaviorInputRef}
                    rows={3}
                    value={desiredBehavior}
                    onChange={(e) => {
                      setDesiredBehavior(e.target.value);
                      if (describeValidationError) setDescribeValidationError(false);
                      setSavedSignature(null);
                    }}
                    placeholder={builder.desiredBehaviorPlaceholder}
                    className="px-3 py-2.5 rounded-xl border border-outline-variant bg-surface text-on-surface font-body text-[13px] leading-[20px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Stage 1 Next Action Banner (Unlocks Questions, Real-Time Cost Sliders & USD/TZS Quote) */}
          <div className="p-gutter-lg rounded-2xl bg-surface-container-low border border-primary/40 flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1 max-w-2xl">
              <span className="font-headline text-[15px] leading-[22px] font-semibold text-on-surface">
                {builder.stage1SideTitle}
              </span>
              <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
                {builder.stage1SideDesc}
              </p>
              {describeValidationError && (
                <p role="alert" className="mt-1 font-label text-[12px] font-semibold text-primary">
                  {builder.descriptionValidationHint}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleFinishDescription}
              className="inline-flex items-center justify-center gap-2 px-gutter-lg py-3.5 rounded-xl bg-primary text-on-primary font-label text-[14px] leading-[20px] font-semibold hover:bg-primary-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{builder.finishDescriptionBtn}</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STAGE 2: QUESTIONS + INTERACTIVE SLIDERS + USD & TZS QUOTE + WHATSAPP */}
      {/* ===================================================================== */}
      {stage === 'estimate' && (
        <div className="flex flex-col gap-gutter-xl">
          {/* Brief Summary Bar + Edit Description Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant">
            <div className="flex items-center gap-gutter-md min-w-0">
              {logoPreviewUrl ? (
                <img
                  src={logoPreviewUrl}
                  alt={brandName || 'Brand logo'}
                  className="w-11 h-11 rounded-lg object-contain bg-surface border border-outline-variant p-0.5 shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-lg bg-surface-container-lowest border border-outline-variant flex items-center justify-center text-primary font-headline font-bold text-[14px] shrink-0">
                  {brandName.trim() ? brandName.trim().slice(0, 2).toUpperCase() : 'WEB'}
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
                  {builder.describedSummaryTitle} · {activeCategoryLabel}
                </span>
                <span className="font-headline text-[15px] font-semibold text-on-surface truncate">
                  {brandName.trim()} {brandMotto.trim() ? `— “${brandMotto.trim()}”` : ''}
                </span>
                {desiredBehavior.trim() && (
                  <span className="font-body text-[12px] text-on-surface-variant line-clamp-1">
                    {desiredBehavior.trim()}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStage('describe')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-[12px] font-medium hover:border-primary transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                edit
              </span>
              <span>{builder.editDescriptionBtn}</span>
            </button>
          </div>

          {isAnalyzing ? (
            <div className="p-gutter-lg rounded-2xl bg-surface-container-low border border-primary/40 flex items-center gap-gutter-sm text-primary font-mono text-[13px]">
              <span className="material-symbols-outlined text-[20px] animate-spin" aria-hidden="true">
                sync
              </span>
              <span>{smart.analyzingLabel}</span>
            </div>
          ) : (
            <>
              {/* Questions Section Asked After Describing What the Website Needs */}
              <div className="p-gutter-lg rounded-2xl bg-surface-container-low border border-primary/40 flex flex-col gap-gutter-lg">
                <div className="flex flex-col gap-0.5">
                  <h4 className="font-headline text-[17px] leading-[24px] font-semibold text-on-surface">
                    {smart.questionsTitle}
                  </h4>
                  <p className="font-body text-[13px] leading-[18px] text-on-surface-variant">
                    {smart.questionsSubtitle}
                  </p>
                </div>

                {/* Question Group 1: What Should Be Included on the Website */}
                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-headline text-[15px] leading-[22px] font-semibold text-on-surface">
                    {builder.featuresChecklistLabel}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-xs sm:gap-gutter-sm">
                    {WEBSITE_FEATURES.map((feat) => {
                      const active = selectedFeatures.includes(feat.id);
                      const label = feat.labels[lang] ?? feat.labels.en;
                      return (
                        <button
                          key={feat.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleFeature(feat.id)}
                          className={`flex items-center gap-2 px-3 py-3 rounded-xl border text-start transition-colors cursor-pointer ${
                            active
                              ? 'bg-surface-container-lowest border-primary text-on-surface shadow-xs'
                              : 'bg-surface border-outline-variant text-on-surface-variant hover:border-primary'
                          }`}
                        >
                          <span
                            className={`material-symbols-outlined text-[18px] shrink-0 ${
                              active ? 'text-primary' : 'text-on-surface-variant'
                            }`}
                            aria-hidden="true"
                          >
                            {active ? 'check_box' : 'check_box_outline_blank'}
                          </span>
                          <span className="font-label text-[12px] sm:text-[13px] leading-[18px] font-medium">
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Question Group 2: Admin Panel / Dashboard Requirement */}
                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-headline text-[15px] leading-[22px] font-semibold text-on-surface">
                    {builder.adminSectionLabel}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <button
                      type="button"
                      aria-pressed={needsAdmin}
                      onClick={() => handleAdminToggle(true)}
                      className={`p-gutter-md rounded-xl border text-start flex flex-col gap-1 transition-colors cursor-pointer ${
                        needsAdmin
                          ? 'bg-surface-container-lowest border-primary text-on-surface shadow-xs'
                          : 'bg-surface border-outline-variant text-on-surface-variant hover:border-primary'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-headline text-[14px] font-semibold text-on-surface">
                        <span
                          className={`material-symbols-outlined text-[18px] ${
                            needsAdmin ? 'text-primary' : 'text-on-surface-variant'
                          }`}
                          aria-hidden="true"
                        >
                          admin_panel_settings
                        </span>
                        <span>{builder.adminYesTitle}</span>
                      </div>
                      <p className="font-body text-[12px] leading-[17px] text-on-surface-variant">
                        {builder.adminYesDesc}
                      </p>
                    </button>

                    <button
                      type="button"
                      aria-pressed={!needsAdmin}
                      onClick={() => handleAdminToggle(false)}
                      className={`p-gutter-md rounded-xl border text-start flex flex-col gap-1 transition-colors cursor-pointer ${
                        !needsAdmin
                          ? 'bg-surface-container-lowest border-primary text-on-surface shadow-xs'
                          : 'bg-surface border-outline-variant text-on-surface-variant hover:border-primary'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-headline text-[14px] font-semibold text-on-surface">
                        <span
                          className={`material-symbols-outlined text-[18px] ${
                            !needsAdmin ? 'text-primary' : 'text-on-surface-variant'
                          }`}
                          aria-hidden="true"
                        >
                          bolt
                        </span>
                        <span>{builder.adminNoTitle}</span>
                      </div>
                      <p className="font-body text-[12px] leading-[17px] text-on-surface-variant">
                        {builder.adminNoDesc}
                      </p>
                    </button>
                  </div>
                </div>

                {/* Question Group 3: Tailored Confirmation Questions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  {[
                    {
                      id: 'q1',
                      prompt: `${smart.q1Prompt} ${activeCategoryLabel}?`,
                      value: q1Confirm,
                      onChange: (val: boolean) => {
                        setQ1Confirm(val);
                        setSavedSignature(null);
                      },
                    },
                    {
                      id: 'q2',
                      prompt: smart.q2Prompt,
                      value: q2Confirm,
                      onChange: (val: boolean) => {
                        setQ2Confirm(val);
                        setSavedSignature(null);
                      },
                    },
                    {
                      id: 'q3',
                      prompt: smart.q3Prompt,
                      value: q3Confirm,
                      onChange: (val: boolean) => {
                        setQ3Confirm(val);
                        setSavedSignature(null);
                      },
                    },
                  ].map((q) => (
                    <div
                      key={q.id}
                      className="p-gutter-md rounded-xl bg-surface-container-lowest border border-outline-variant flex flex-col justify-between gap-gutter-sm"
                    >
                      <p className="font-body text-[13px] leading-[19px] text-on-surface">
                        {q.prompt}
                      </p>
                      <div className="flex flex-wrap gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => q.onChange(true)}
                          className={`px-2.5 py-1 rounded text-[12px] font-label font-medium border transition-colors cursor-pointer ${
                            q.value
                              ? 'bg-primary text-on-primary border-primary'
                              : 'bg-surface text-on-surface-variant border-outline-variant hover:border-primary'
                          }`}
                        >
                          {smart.yesKeepLabel}
                        </button>
                        <button
                          type="button"
                          onClick={() => q.onChange(false)}
                          className={`px-2.5 py-1 rounded text-[12px] font-label font-medium border transition-colors cursor-pointer ${
                            !q.value
                              ? 'bg-tertiary text-on-tertiary border-tertiary'
                              : 'bg-surface text-on-surface-variant border-outline-variant hover:border-primary'
                          }`}
                        >
                          {smart.noAdjustLabel}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Real-Time Interactive Sliders + Live USD & TZS Quote + Save & WhatsApp */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
                {/* Left: 3 Core Sliders + Pages + Smart Add/Trim Recommendations */}
                <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
                  <div className="p-gutter-md md:p-gutter-lg rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-lg">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex flex-col gap-0.5">
                        <h4 className="font-headline text-[16px] leading-[22px] font-semibold text-on-surface">
                          {builder.slidersSectionTitle}
                        </h4>
                        <p className="font-body text-[13px] leading-[18px] text-on-surface-variant">
                          {builder.slidersSectionSubtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          seedSlidersFromDescription(true, true);
                          setSavedSignature(null);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-label text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start ${
                          resyncedNotice
                            ? 'bg-secondary text-on-secondary border-secondary'
                            : 'bg-surface-container-lowest border-outline-variant text-on-surface hover:border-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          {resyncedNotice ? 'check_circle' : 'refresh'}
                        </span>
                        <span>
                          {resyncedNotice ? builder.syncSlidersDoneLabel : builder.syncSlidersBtn}
                        </span>
                      </button>
                    </div>

                    {/* SLIDER 1: Page Complexity (1..5) */}
                    <div className="flex flex-col gap-1.5 p-gutter-md rounded-xl bg-surface-container-lowest border border-outline-variant">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="slider-page-complexity"
                          className="font-headline text-[14px] leading-[20px] font-semibold text-on-surface"
                        >
                          {builder.pageComplexityLabel}
                        </label>
                        <span className="font-mono text-[12px] font-bold text-primary tabular-nums">
                          {pageComplexity} / 5
                        </span>
                      </div>
                      <input
                        id="slider-page-complexity"
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        value={pageComplexity}
                        onChange={(e) => {
                          setPageComplexity(Number(e.target.value));
                          setSavedSignature(null);
                        }}
                        className="w-full accent-primary cursor-pointer"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-body text-[12px] text-on-surface-variant">
                          {builder.pageComplexityLevels[pageComplexity - 1]}
                        </span>
                        <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                          1 – 5
                        </span>
                      </div>
                    </div>

                    {/* SLIDER 2: Database Features (0..5) */}
                    <div className="flex flex-col gap-1.5 p-gutter-md rounded-xl bg-surface-container-lowest border border-outline-variant">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="slider-database-features"
                          className="font-headline text-[14px] leading-[20px] font-semibold text-on-surface"
                        >
                          {builder.databaseFeaturesLabel}
                        </label>
                        <span className="font-mono text-[12px] font-bold text-primary tabular-nums">
                          {databaseLevel} / 5
                        </span>
                      </div>
                      <input
                        id="slider-database-features"
                        type="range"
                        min={0}
                        max={5}
                        step={1}
                        value={databaseLevel}
                        onChange={(e) => {
                          const next = Number(e.target.value);
                          setDatabaseLevel(next);
                          if (next >= 3 && !needsAdmin) setNeedsAdmin(true);
                          setSavedSignature(null);
                        }}
                        className="w-full accent-primary cursor-pointer"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-body text-[12px] text-on-surface-variant">
                          {builder.databaseFeaturesLevels[databaseLevel]}
                        </span>
                        <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                          0 – 5
                        </span>
                      </div>
                    </div>

                    {/* SLIDER 3: AI Integration (0..5) */}
                    <div className="flex flex-col gap-1.5 p-gutter-md rounded-xl bg-surface-container-lowest border border-outline-variant">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="slider-ai-integration"
                          className="font-headline text-[14px] leading-[20px] font-semibold text-on-surface"
                        >
                          {builder.aiIntegrationLabel}
                        </label>
                        <span className="font-mono text-[12px] font-bold text-primary tabular-nums">
                          {aiLevel} / 5
                        </span>
                      </div>
                      <input
                        id="slider-ai-integration"
                        type="range"
                        min={0}
                        max={5}
                        step={1}
                        value={aiLevel}
                        onChange={(e) => {
                          setAiLevel(Number(e.target.value));
                          setSavedSignature(null);
                        }}
                        className="w-full accent-primary cursor-pointer"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-body text-[12px] text-on-surface-variant">
                          {builder.aiIntegrationLevels[aiLevel]}
                        </span>
                        <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                          0 – 5
                        </span>
                      </div>
                    </div>

                    {/* Number of Pages + Domain/Multilingual Toggles */}
                    <div className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="estimator-pages-range"
                          className="font-headline text-[14px] leading-[20px] font-semibold text-on-surface"
                        >
                          {copy.pagesLabel}
                        </label>
                        <div className="flex items-center gap-gutter-xs">
                          <button
                            type="button"
                            onClick={() => {
                              setPages((prev) => Math.max(1, prev - 1));
                              setSavedSignature(null);
                            }}
                            disabled={pages <= 1}
                            aria-label="Decrease number of pages"
                            className="w-7 h-7 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-[15px] flex items-center justify-center hover:border-primary disabled:opacity-40 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="min-w-[80px] text-center font-mono text-[13px] font-bold text-primary tabular-nums">
                            {pages} {pageUnit}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setPages((prev) => Math.min(30, prev + 1));
                              setSavedSignature(null);
                            }}
                            disabled={pages >= 30}
                            aria-label="Increase number of pages"
                            className="w-7 h-7 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-[15px] flex items-center justify-center hover:border-primary disabled:opacity-40 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <input
                        id="estimator-pages-range"
                        type="range"
                        min={1}
                        max={30}
                        value={pages}
                        onChange={(e) => {
                          setPages(Number(e.target.value));
                          setSavedSignature(null);
                        }}
                        className="w-full accent-primary cursor-pointer"
                      />

                      <div className="flex flex-wrap gap-gutter-xs pt-1">
                        <button
                          type="button"
                          aria-pressed={includeCustomDomain}
                          onClick={() => {
                            setIncludeCustomDomain((prev) => !prev);
                            setSavedSignature(null);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-label text-[12px] font-medium cursor-pointer transition-colors ${
                            includeCustomDomain
                              ? 'bg-surface-container-lowest border-primary text-on-surface'
                              : 'bg-surface border-outline-variant text-on-surface-variant'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[15px] text-primary" aria-hidden="true">
                            {includeCustomDomain ? 'check_box' : 'check_box_outline_blank'}
                          </span>
                          <span>{copy.integrations['custom-domain'].label}</span>
                        </button>

                        <button
                          type="button"
                          aria-pressed={includeMultilingual}
                          onClick={() => {
                            setIncludeMultilingual((prev) => !prev);
                            setSavedSignature(null);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-label text-[12px] font-medium cursor-pointer transition-colors ${
                            includeMultilingual
                              ? 'bg-surface-container-lowest border-primary text-on-surface'
                              : 'bg-surface border-outline-variant text-on-surface-variant'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[15px] text-primary" aria-hidden="true">
                            {includeMultilingual ? 'check_box' : 'check_box_outline_blank'}
                          </span>
                          <span>{copy.integrations.multilingual.label}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Smart Add / Trim Recommendations */}
                  <div className="p-gutter-md md:p-gutter-lg rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-md">
                    <h4 className="font-headline text-[15px] leading-[22px] font-semibold text-on-surface">
                      {smart.recommendationsTitle}
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                      <div className="p-gutter-md rounded-xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-gutter-sm">
                        <div className="flex items-center gap-1.5 font-headline text-[14px] font-semibold text-primary">
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            add_circle
                          </span>
                          <span>{smart.addTitle}</span>
                        </div>

                        {addRecommendations.length === 0 ? (
                          <p className="font-body text-[12px] leading-[18px] text-on-surface-variant">
                            {smart.noAddNeeded}
                          </p>
                        ) : (
                          <div className="flex flex-col gap-gutter-xs">
                            {addRecommendations.map((rec) => (
                              <div
                                key={rec.key}
                                className="flex items-start justify-between gap-gutter-sm p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/60"
                              >
                                <div className="flex flex-col gap-0.5">
                                  <span className="font-label text-[12px] font-semibold text-on-surface">
                                    {rec.label}
                                  </span>
                                  <span className="font-body text-[11px] leading-[16px] text-on-surface-variant">
                                    {rec.reason}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => applySmartAction(rec.action, 'add')}
                                  className="px-2.5 py-1 rounded bg-primary text-on-primary font-label text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  {smart.applyAddBtn}
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="p-gutter-md rounded-xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-gutter-sm">
                        <div className="flex items-center gap-1.5 font-headline text-[14px] font-semibold text-tertiary">
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            content_cut
                          </span>
                          <span>{smart.trimTitle}</span>
                        </div>

                        {trimRecommendations.length === 0 ? (
                          <p className="font-body text-[12px] leading-[18px] text-on-surface-variant">
                            {smart.noTrimNeeded}
                          </p>
                        ) : (
                          <div className="flex flex-col gap-gutter-xs">
                            {trimRecommendations.map((rec) => (
                              <div
                                key={rec.key}
                                className="flex items-start justify-between gap-gutter-sm p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/60"
                              >
                                <div className="flex flex-col gap-0.5">
                                  <span className="font-label text-[12px] font-semibold text-on-surface">
                                    {rec.label}
                                  </span>
                                  <span className="font-body text-[11px] leading-[16px] text-on-surface-variant">
                                    {rec.reason}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => applySmartAction(rec.action, 'trim')}
                                  className="px-2.5 py-1 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:border-primary font-label text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  {smart.applyTrimBtn}
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Real-Time Dynamic Cost Estimate (USD + TZS Directly Below) + Save & WhatsApp */}
                <div
                  className="lg:col-span-5 p-gutter-lg rounded-xl bg-surface-container-low border border-outline-variant flex flex-col justify-between gap-gutter-md"
                  aria-live="polite"
                >
                  <div className="flex flex-col gap-gutter-md">
                    <div className="grid grid-cols-2 gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-label text-[11px] text-on-surface-variant">
                          {builder.sizeLabel}
                        </span>
                        <span className="font-headline text-[14px] font-semibold text-on-surface tabular-nums">
                          {websiteSizeLabel} ({pages} {pageUnit})
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-label text-[11px] text-on-surface-variant">
                          {builder.functionalityLabel}
                        </span>
                        <span className="font-headline text-[14px] font-semibold text-on-surface">
                          {functionalityLevelLabel}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 pb-gutter-sm border-b border-outline-variant">
                      <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                        {copy.estimatedTimeLabel}
                      </span>
                      <span className="font-headline text-[22px] leading-[28px] font-bold text-primary tabular-nums">
                        {estimatedTime}
                      </span>
                    </div>

                    {/* Dynamic USD Estimate + TZS Directly Beneath It */}
                    <div className="flex flex-col gap-1.5 pb-gutter-md border-b border-outline-variant">
                      <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                        {copy.estimatedBudgetLabel}
                      </span>
                      <span className="font-headline text-[28px] leading-[34px] font-bold text-on-surface tabular-nums">
                        {budgetUsdRange}
                      </span>

                      <div className="mt-1 p-2.5 rounded-lg bg-surface-container-lowest border border-primary/30 flex flex-col gap-0.5">
                        <span className="font-label text-[11px] font-medium text-on-surface-variant">
                          {builder.tzsEstimateLabel}
                        </span>
                        <span className="font-mono text-[16px] leading-[22px] font-bold text-primary tabular-nums">
                          {budgetTzsRange}
                        </span>
                        <span className="font-body text-[11px] text-on-surface-variant/80">
                          {builder.tzsExchangeNote}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-[11px] leading-[16px] text-primary uppercase tracking-wider">
                        {copy.scopeSummaryPrefix}
                      </span>
                      <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
                        {scopeText}
                      </p>
                      <p className="font-body text-[12px] leading-[18px] text-on-surface-variant/80">
                        {copy.noteText}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
                    {isSavedCurrent && (
                      <div className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-lowest border border-secondary text-[12px] font-label font-medium text-secondary">
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          notifications_active
                        </span>
                        <span>{smart.savedNotificationBadge}</span>
                      </div>
                    )}

                    {saveError && (
                      <div className="px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant text-[12px] font-body text-on-surface-variant">
                        {saveError}
                      </div>
                    )}

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        void persistRequest();
                      }}
                      className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-3 rounded-xl bg-[#16A34A] text-white font-label text-[14px] leading-[20px] font-semibold hover:bg-[#15803D] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        chat
                      </span>
                      <span>{smart.whatsappBtn}</span>
                    </a>

                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => {
                          void persistRequest();
                        }}
                        disabled={isSaving || isSavedCurrent}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-gutter-sm py-2 rounded-lg bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-[12px] leading-[18px] font-medium hover:border-primary disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          {isSavedCurrent ? 'check_circle' : 'cloud_upload'}
                        </span>
                        <span>{smart.saveOnlyBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleBookClick}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-gutter-sm py-2 rounded-lg bg-primary text-on-primary font-label text-[12px] leading-[18px] font-medium hover:bg-primary-container transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          calendar_month
                        </span>
                        <span>{copy.bookEstimateBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center justify-center px-gutter-sm py-2 rounded-lg bg-surface-container-lowest text-on-surface-variant border border-outline-variant font-label text-[12px] leading-[18px] font-medium hover:border-primary transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {copy.resetBtn}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic Recharts Project Tier Budget Visualization */}
              <BudgetTierChart
                lang={lang}
                estimatedBudget={baseCost}
                budgetRange={budgetUsdRange}
                tzsRange={budgetTzsCompact}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
