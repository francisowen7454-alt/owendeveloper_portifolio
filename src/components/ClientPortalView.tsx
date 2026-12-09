import { type User } from 'firebase/auth';
import { useState } from 'react';
import { type LanguageCode } from '../data/translationTypes';
import { exportClientRequestPdf } from '../lib/exportClientPdf';
import {
  type ClientRequestRecord,
  type ClientRequestStatus,
  OWNER_EMAIL,
  OWNER_WHATSAPP_NUMBER,
  isVerifiedOwner,
  markAllClientRequestsRead,
  markClientRequestRead,
  signInOwnerWithGoogle,
  signOutOwner,
  updateClientRequestStatus,
} from '../lib/firebase';

interface ClientPortalViewProps {
  lang: LanguageCode;
  user: User | null;
  requests: ClientRequestRecord[];
  portalError: Error | null;
  onRetrySubscription: () => void;
}

interface PortalCopy {
  kicker: string;
  title: string;
  subtitle: string;
  signInTitle: string;
  signInDesc: string;
  signInBtn: string;
  wrongAccountTitle: string;
  wrongAccountDesc: string;
  signOutBtn: string;
  tabAllClients: string;
  tabNotifications: string;
  markAllReadBtn: string;
  unreadLabel: string;
  totalLabel: string;
  emptyClients: string;
  emptyNotifications: string;
  clientLabel: string;
  websiteLabel: string;
  typeSectorLabel: string;
  pagesLabel: string;
  integrationsLabel: string;
  answersLabel: string;
  recommendationsLabel: string;
  estimateLabel: string;
  statusLabel: string;
  markReadBtn: string;
  markUnreadBtn: string;
  exportPdfBtn: string;
  exportedPdfBtn: string;
  replyWhatsappBtn: string;
  statusNames: Record<ClientRequestStatus, string>;
  filterAll: string;
}

const PORTAL_COPY: Record<LanguageCode, PortalCopy> = {
  en: {
    kicker: 'Owner Portal & Alerts',
    title: 'Clients & Live Notifications',
    subtitle: 'Monitor every client who used the website calculator, inspect their business scope, and reply via WhatsApp.',
    signInTitle: 'Owner Sign-In Required',
    signInDesc: `Sign in with your Google owner account (${OWNER_EMAIL}) to view client inquiries and live service notifications.`,
    signInBtn: 'Sign in with Google',
    wrongAccountTitle: 'Restricted to Owner Account',
    wrongAccountDesc: `You are signed in with a different email. Only ${OWNER_EMAIL} can access client inquiries.`,
    signOutBtn: 'Sign Out & Switch Account',
    tabAllClients: 'All Clients',
    tabNotifications: 'Notifications',
    markAllReadBtn: 'Mark All Read',
    unreadLabel: 'Unread Alerts',
    totalLabel: 'Total Clients',
    emptyClients: 'No client service requests yet. Submissions from the website calculator will appear here live.',
    emptyNotifications: 'All caught up! No unread client notifications right now.',
    clientLabel: 'Client',
    websiteLabel: 'Website Name',
    typeSectorLabel: 'Type & Business',
    pagesLabel: 'Pages',
    integrationsLabel: 'Integrations',
    answersLabel: 'Client Answers & Notes',
    recommendationsLabel: 'System Recommendations',
    estimateLabel: 'Calculated Estimate',
    statusLabel: 'Status',
    markReadBtn: 'Mark Read',
    markUnreadBtn: 'Mark Unread',
    exportPdfBtn: 'Export PDF',
    exportedPdfBtn: 'PDF Saved',
    replyWhatsappBtn: 'Open WhatsApp Follow-Up',
    statusNames: {
      new: 'New',
      contacted: 'Contacted',
      in_progress: 'In Progress',
      completed: 'Completed',
    },
    filterAll: 'All',
  },
  sw: {
    kicker: 'Ofisi ya Mmiliki & Taarifa',
    title: 'Sehemu ya Wateja & Notifications',
    subtitle: 'Ona kila mteja aliyeingia na kuhitaji huduma ya website, majibu yake, kiasi alichokadiriwa na umjibu WhatsApp.',
    signInTitle: 'Ingia Kama Mmiliki (Owen)',
    signInDesc: `Ingia kwa akaunti yako ya Google (${OWNER_EMAIL}) ili kuona wateja waliojaza maombi na taarifa mpya (notifications).`,
    signInBtn: 'Ingia na Google',
    wrongAccountTitle: 'Akaunti Hii Haina Ruhusa',
    wrongAccountDesc: `Umeingia kwa barua pepe tofauti. Ni ${OWNER_EMAIL} pekee anayeweza kuona orodha ya wateja.`,
    signOutBtn: 'Toka & Badilisha Akaunti',
    tabAllClients: 'Wateja Wote',
    tabNotifications: 'Notifications',
    markAllReadBtn: 'Soma Zote',
    unreadLabel: 'Taarifa Mpya',
    totalLabel: 'Jumla ya Wateja',
    emptyClients: 'Bado hakuna mteja aliyetuma maombi. Wateja wakikamilisha kikadiriaji wataonekana hapa papo hapo.',
    emptyNotifications: 'Hakuna notification mpya ambazo hazijasomwa kwa sasa.',
    clientLabel: 'Jina la Mteja',
    websiteLabel: 'Jina la Website',
    typeSectorLabel: 'Aina & Biashara',
    pagesLabel: 'Kurasa',
    integrationsLabel: 'Miunganisho',
    answersLabel: 'Majibu & Maelezo ya Mteja',
    recommendationsLabel: 'Mapendekezo ya Mfumo',
    estimateLabel: 'Kiasi & Muda wa Mfumo',
    statusLabel: 'Hali ya Kazi',
    markReadBtn: 'Weka Imesomwa',
    markUnreadBtn: 'Weka Haijasomwa',
    exportPdfBtn: 'Pakua PDF',
    exportedPdfBtn: 'PDF Imepakuliwa',
    replyWhatsappBtn: 'Mfuatilie Kwenye WhatsApp',
    statusNames: {
      new: 'Mpya',
      contacted: 'Amewasiliana',
      in_progress: 'Inafanyiwa Kazi',
      completed: 'Imekamilika',
    },
    filterAll: 'Wote',
  },
  fr: {
    kicker: 'Portail Propriétaire',
    title: 'Clients & Notifications en Direct',
    subtitle: 'Consultez chaque client ayant utilisé le calculateur web et répondez via WhatsApp.',
    signInTitle: 'Connexion Propriétaire Requise',
    signInDesc: `Connectez-vous avec Google (${OWNER_EMAIL}) pour voir les demandes clients.`,
    signInBtn: 'Se connecter avec Google',
    wrongAccountTitle: 'Accès Réservé au Propriétaire',
    wrongAccountDesc: `Seul le compte ${OWNER_EMAIL} est autorisé à consulter les clients.`,
    signOutBtn: 'Déconnexion',
    tabAllClients: 'Tous les Clients',
    tabNotifications: 'Notifications',
    markAllReadBtn: 'Tout marquer lu',
    unreadLabel: 'Alertes non lues',
    totalLabel: 'Total Clients',
    emptyClients: 'Aucune demande client pour le moment.',
    emptyNotifications: 'Aucune notification non lue.',
    clientLabel: 'Client',
    websiteLabel: 'Nom du Site',
    typeSectorLabel: 'Type & Secteur',
    pagesLabel: 'Pages',
    integrationsLabel: 'Intégrations',
    answersLabel: 'Réponses & Notes',
    recommendationsLabel: 'Recommandations',
    estimateLabel: 'Estimation Calculée',
    statusLabel: 'Statut',
    markReadBtn: 'Marquer lu',
    markUnreadBtn: 'Marquer non lu',
    exportPdfBtn: 'Exporter PDF',
    exportedPdfBtn: 'PDF enregistre',
    replyWhatsappBtn: 'Contacter sur WhatsApp',
    statusNames: {
      new: 'Nouveau',
      contacted: 'Contacté',
      in_progress: 'En cours',
      completed: 'Terminé',
    },
    filterAll: 'Tous',
  },
  es: {
    kicker: 'Portal del Propietario',
    title: 'Clientes y Notificaciones en Vivo',
    subtitle: 'Revisa cada cliente que solicitó presupuesto web y responde por WhatsApp.',
    signInTitle: 'Acceso del Propietario',
    signInDesc: `Inicia sesión con Google (${OWNER_EMAIL}) para ver clientes y notificaciones.`,
    signInBtn: 'Iniciar sesión con Google',
    wrongAccountTitle: 'Acceso Restringido',
    wrongAccountDesc: `Solo ${OWNER_EMAIL} puede ver las solicitudes de clientes.`,
    signOutBtn: 'Cerrar sesión',
    tabAllClients: 'Todos los Clientes',
    tabNotifications: 'Notificaciones',
    markAllReadBtn: 'Marcar todo leído',
    unreadLabel: 'Alertas sin leer',
    totalLabel: 'Total Clientes',
    emptyClients: 'Aún no hay solicitudes de clientes.',
    emptyNotifications: 'No hay notificaciones pendientes.',
    clientLabel: 'Cliente',
    websiteLabel: 'Nombre de la Web',
    typeSectorLabel: 'Tipo y Negocio',
    pagesLabel: 'Páginas',
    integrationsLabel: 'Integraciones',
    answersLabel: 'Respuestas y Notas',
    recommendationsLabel: 'Recomendaciones',
    estimateLabel: 'Presupuesto Calculado',
    statusLabel: 'Estado',
    markReadBtn: 'Marcar leído',
    markUnreadBtn: 'Marcar no leído',
    exportPdfBtn: 'Exportar PDF',
    exportedPdfBtn: 'PDF guardado',
    replyWhatsappBtn: 'Responder en WhatsApp',
    statusNames: {
      new: 'Nuevo',
      contacted: 'Contactado',
      in_progress: 'En progreso',
      completed: 'Completado',
    },
    filterAll: 'Todos',
  },
  ar: {
    kicker: 'لوحة المالك والتنبيهات',
    title: 'العملاء والإشعارات المباشرة',
    subtitle: 'تابع كل عميل طلب خدمة بناء موقع وراجع تقديره وتواصل معه عبر واتساب.',
    signInTitle: 'تسجيل دخول المالك مطلوب',
    signInDesc: `سجل الدخول بحساب Google (${OWNER_EMAIL}) لعرض طلبات العملاء والإشعارات.`,
    signInBtn: 'تسجيل الدخول عبر Google',
    wrongAccountTitle: 'حساب غير مصرح له',
    wrongAccountDesc: `الوصول مقصور على ${OWNER_EMAIL} فقط.`,
    signOutBtn: 'تسجيل الخروج',
    tabAllClients: 'كل العملاء',
    tabNotifications: 'الإشعارات',
    markAllReadBtn: 'تحديد الكل كمقروء',
    unreadLabel: 'إشعارات غير مقروءة',
    totalLabel: 'إجمالي العملاء',
    emptyClients: 'لا توجد طلبات عملاء بعد.',
    emptyNotifications: 'لا توجد إشعارات غير مقروءة حالياً.',
    clientLabel: 'العميل',
    websiteLabel: 'اسم الموقع',
    typeSectorLabel: 'النوع والنشاط',
    pagesLabel: 'الصفحات',
    integrationsLabel: 'التكاملات',
    answersLabel: 'الإجابات والملاحظات',
    recommendationsLabel: 'توصيات النظام',
    estimateLabel: 'التقدير المحسوب',
    statusLabel: 'الحالة',
    markReadBtn: 'تحديد كمقروء',
    markUnreadBtn: 'تحديد كغير مقروء',
    exportPdfBtn: 'تصدير PDF',
    exportedPdfBtn: 'تم حفظ PDF',
    replyWhatsappBtn: 'المتابعة عبر واتساب',
    statusNames: {
      new: 'جديد',
      contacted: 'تم التواصل',
      in_progress: 'قيد التنفيذ',
      completed: 'مكتمل',
    },
    filterAll: 'الكل',
  },
  zh: {
    kicker: '站长管理与提醒',
    title: '客户需求与实时通知',
    subtitle: '查看每位提交建站评估的客户需求、配置详情与预算，并一键通过 WhatsApp 跟进。',
    signInTitle: '需要站长登录',
    signInDesc: `请使用站长 Google 账号 (${OWNER_EMAIL}) 登录以查看客户需求与实时通知。`,
    signInBtn: '使用 Google 登录',
    wrongAccountTitle: '无权访问',
    wrongAccountDesc: `仅限 ${OWNER_EMAIL} 查看客户数据。`,
    signOutBtn: '退出并切换账号',
    tabAllClients: '全部客户',
    tabNotifications: '未读通知',
    markAllReadBtn: '全部标为已读',
    unreadLabel: '未读通知',
    totalLabel: '客户总数',
    emptyClients: '暂无客户需求记录。',
    emptyNotifications: '当前没有未读通知。',
    clientLabel: '客户姓名',
    websiteLabel: '网站名称',
    typeSectorLabel: '类型与行业',
    pagesLabel: '页面数',
    integrationsLabel: '所选集成',
    answersLabel: '确认问答与备注',
    recommendationsLabel: '系统建议',
    estimateLabel: '系统报价与工期',
    statusLabel: '状态',
    markReadBtn: '标为已读',
    markUnreadBtn: '标为未读',
    exportPdfBtn: '导出 PDF',
    exportedPdfBtn: 'PDF 已保存',
    replyWhatsappBtn: 'WhatsApp 跟进',
    statusNames: {
      new: '新需求',
      contacted: '已联系',
      in_progress: '进行中',
      completed: '已完成',
    },
    filterAll: '全部',
  },
  pt: {
    kicker: 'Portal do Proprietário',
    title: 'Clientes & Notificações ao Vivo',
    subtitle: 'Acompanhe cada cliente que calculou um site e responda pelo WhatsApp.',
    signInTitle: 'Login do Proprietário',
    signInDesc: `Entre com sua conta Google (${OWNER_EMAIL}) para ver solicitações e alertas.`,
    signInBtn: 'Entrar com Google',
    wrongAccountTitle: 'Acesso Restrito',
    wrongAccountDesc: `Apenas ${OWNER_EMAIL} pode acessar os dados de clientes.`,
    signOutBtn: 'Sair e trocar conta',
    tabAllClients: 'Todos os Clientes',
    tabNotifications: 'Notificações',
    markAllReadBtn: 'Marcar todas como lidas',
    unreadLabel: 'Alertas não lidos',
    totalLabel: 'Total de Clientes',
    emptyClients: 'Nenhuma solicitação de cliente ainda.',
    emptyNotifications: 'Nenhuma notificação pendente.',
    clientLabel: 'Cliente',
    websiteLabel: 'Nome do Site',
    typeSectorLabel: 'Tipo & Negócio',
    pagesLabel: 'Páginas',
    integrationsLabel: 'Integrações',
    answersLabel: 'Respostas & Notas',
    recommendationsLabel: 'Recomendações',
    estimateLabel: 'Estimativa',
    statusLabel: 'Status',
    markReadBtn: 'Marcar lida',
    markUnreadBtn: 'Marcar não lida',
    exportPdfBtn: 'Exportar PDF',
    exportedPdfBtn: 'PDF salvo',
    replyWhatsappBtn: 'Responder no WhatsApp',
    statusNames: {
      new: 'Novo',
      contacted: 'Contatado',
      in_progress: 'Em andamento',
      completed: 'Concluído',
    },
    filterAll: 'Todos',
  },
  de: {
    kicker: 'Inhaber-Portal & Alarme',
    title: 'Kunden & Live-Benachrichtigungen',
    subtitle: 'Sehen Sie alle eingegangenen Website-Kalkulationen und antworten Sie per WhatsApp.',
    signInTitle: 'Inhaber-Anmeldung erforderlich',
    signInDesc: `Melden Sie sich mit Google (${OWNER_EMAIL}) an, um Kundenanfragen einzusehen.`,
    signInBtn: 'Mit Google anmelden',
    wrongAccountTitle: 'Zugriff eingeschränkt',
    wrongAccountDesc: `Nur ${OWNER_EMAIL} darf Kundenanfragen einsehen.`,
    signOutBtn: 'Abmelden',
    tabAllClients: 'Alle Kunden',
    tabNotifications: 'Benachrichtigungen',
    markAllReadBtn: 'Alle gelesen',
    unreadLabel: 'Ungelesene Alarme',
    totalLabel: 'Kunden gesamt',
    emptyClients: 'Noch keine Kundenanfragen vorhanden.',
    emptyNotifications: 'Keine ungelesenen Benachrichtigungen.',
    clientLabel: 'Kunde',
    websiteLabel: 'Website-Name',
    typeSectorLabel: 'Typ & Branche',
    pagesLabel: 'Seiten',
    integrationsLabel: 'Integrationen',
    answersLabel: 'Antworten & Notizen',
    recommendationsLabel: 'Empfehlungen',
    estimateLabel: 'Kalkulation',
    statusLabel: 'Status',
    markReadBtn: 'Als gelesen',
    markUnreadBtn: 'Als ungelesen',
    exportPdfBtn: 'PDF exportieren',
    exportedPdfBtn: 'PDF gespeichert',
    replyWhatsappBtn: 'Per WhatsApp antworten',
    statusNames: {
      new: 'Neu',
      contacted: 'Kontaktiert',
      in_progress: 'In Arbeit',
      completed: 'Fertig',
    },
    filterAll: 'Alle',
  },
  ja: {
    kicker: 'オーナー管理・通知',
    title: '顧客一覧・ライブ通知',
    subtitle: 'サイト見積もりを送信した顧客の要件を確認し、WhatsAppで返信できます。',
    signInTitle: 'オーナーログインが必要です',
    signInDesc: `顧客データと通知を見るには ${OWNER_EMAIL} でGoogleログインしてください。`,
    signInBtn: 'Googleでログイン',
    wrongAccountTitle: 'アクセス権限がありません',
    wrongAccountDesc: `${OWNER_EMAIL} のみ閲覧できます。`,
    signOutBtn: 'ログアウト',
    tabAllClients: 'すべての顧客',
    tabNotifications: '通知',
    markAllReadBtn: 'すべて既読',
    unreadLabel: '未読通知',
    totalLabel: '総顧客数',
    emptyClients: 'まだ顧客リクエストはありません。',
    emptyNotifications: '未読の通知はありません。',
    clientLabel: '顧客名',
    websiteLabel: 'サイト名',
    typeSectorLabel: '種別・業種',
    pagesLabel: 'ページ数',
    integrationsLabel: '連携機能',
    answersLabel: '回答・メモ',
    recommendationsLabel: '提案内容',
    estimateLabel: '試算額・期間',
    statusLabel: 'ステータス',
    markReadBtn: '既読にする',
    markUnreadBtn: '未読にする',
    exportPdfBtn: 'PDF出力',
    exportedPdfBtn: 'PDF保存完了',
    replyWhatsappBtn: 'WhatsAppで返信',
    statusNames: {
      new: '新規',
      contacted: '連絡済み',
      in_progress: '進行中',
      completed: '完了',
    },
    filterAll: 'すべて',
  },
  hi: {
    kicker: 'ओनर पोर्टल और अलर्ट',
    title: 'क्लाइंट और लाइव सूचनाएँ',
    subtitle: 'कैलकुलेटर से आने वाले हर क्लाइंट की जानकारी देखें और WhatsApp पर जवाब दें।',
    signInTitle: 'ओनर लॉगिन आवश्यक',
    signInDesc: `क्लाइंट अनुरोध देखने के लिए ${OWNER_EMAIL} से Google साइन-इन करें।`,
    signInBtn: 'Google से साइन इन करें',
    wrongAccountTitle: 'अनुमति सीमित है',
    wrongAccountDesc: `केवल ${OWNER_EMAIL} ही यह डेटा देख सकता है।`,
    signOutBtn: 'साइन आउट करें',
    tabAllClients: 'सभी क्लाइंट',
    tabNotifications: 'सूचनाएँ',
    markAllReadBtn: 'सभी पढ़ा हुआ मानें',
    unreadLabel: 'अपठित अलर्ट',
    totalLabel: 'कुल क्लाइंट',
    emptyClients: 'अभी तक कोई क्लाइंट अनुरोध नहीं आया है।',
    emptyNotifications: 'कोई अपठित सूचना नहीं है।',
    clientLabel: 'क्लाइंट',
    websiteLabel: 'वेबसाइट नाम',
    typeSectorLabel: 'प्रकार व व्यवसाय',
    pagesLabel: 'पेज',
    integrationsLabel: 'इंटीग्रेशन',
    answersLabel: 'उत्तर और नोट्स',
    recommendationsLabel: 'सिस्टम सलाह',
    estimateLabel: 'अनुमानित बजट',
    statusLabel: 'स्थिति',
    markReadBtn: 'पढ़ा हुआ चिह्नित करें',
    markUnreadBtn: 'अपठित चिह्नित करें',
    exportPdfBtn: 'PDF डाउनलोड',
    exportedPdfBtn: 'PDF सहेजा गया',
    replyWhatsappBtn: 'WhatsApp पर जवाब दें',
    statusNames: {
      new: 'नया',
      contacted: 'संपर्क किया गया',
      in_progress: 'प्रगति पर',
      completed: 'पूर्ण',
    },
    filterAll: 'सभी',
  },
};

export function ClientPortalView({
  lang,
  user,
  requests,
  portalError,
  onRetrySubscription,
}: ClientPortalViewProps) {
  const [activeTab, setActiveTab] = useState<'clients' | 'notifications'>('clients');
  const [statusFilter, setStatusFilter] = useState<'all' | ClientRequestStatus>('all');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [exportedId, setExportedId] = useState<string | null>(null);

  const copy = PORTAL_COPY[lang] ?? PORTAL_COPY.en;
  const ownerAuthorized = isVerifiedOwner(user);
  const unreadRequests = requests.filter((r) => !r.isRead);

  if (portalError) {
    throw portalError;
  }

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInOwnerWithGoogle();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign-in cancelled or failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutOwner();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStatusChange = async (id: string, status: ClientRequestStatus) => {
    setActionError(null);
    try {
      await updateClientRequestStatus(id, status);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to update status.');
    }
  };

  const handleToggleRead = async (req: ClientRequestRecord) => {
    setActionError(null);
    try {
      await markClientRequestRead(req.id, !req.isRead);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to update read status.');
    }
  };

  const handleMarkAllRead = async () => {
    setActionError(null);
    try {
      await markAllClientRequestsRead(unreadRequests.map((r) => r.id));
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to mark all as read.');
    }
  };

  const handleExportPdf = async (req: ClientRequestRecord) => {
    setActionError(null);
    try {
      await exportClientRequestPdf(req, lang);
      setExportedId(req.id);
      window.setTimeout(() => {
        setExportedId((prev) => (prev === req.id ? null : prev));
      }, 2400);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to generate PDF document.');
    }
  };

  const visibleRequests = (activeTab === 'notifications' ? unreadRequests : requests).filter(
    (r) => (statusFilter === 'all' ? true : r.status === statusFilter),
  );

  return (
    <section className="py-section-sm md:py-section-lg bg-surface flex-1">
      <div className="max-w-[1100px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-[12px] leading-[16px] text-primary uppercase tracking-wider">
              {copy.kicker}
            </span>
            <h1 className="font-headline text-[28px] leading-[34px] md:text-[38px] md:leading-[44px] font-bold text-on-surface">
              {copy.title}
            </h1>
            <p className="font-body text-[14px] md:text-[15px] leading-[22px] text-on-surface-variant max-w-prose">
              {copy.subtitle}
            </p>
          </div>

          {user && (
            <div className="flex items-center gap-gutter-sm shrink-0">
              <span className="font-mono text-[12px] text-on-surface-variant truncate max-w-[220px]">
                {user.email}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="px-gutter-md py-2 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-[12px] font-medium hover:border-primary transition-colors cursor-pointer"
              >
                {copy.signOutBtn}
              </button>
            </div>
          )}
        </div>

        {/* Auth Gate */}
        {!user ? (
          <div className="p-gutter-xl rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-sm flex flex-col items-start gap-gutter-md max-w-xl">
            <div className="w-12 h-12 rounded-xl bg-surface-container-low text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                admin_panel_settings
              </span>
            </div>
            <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-on-surface">
              {copy.signInTitle}
            </h2>
            <p className="font-body text-[14px] leading-[21px] text-on-surface-variant">
              {copy.signInDesc}
            </p>
            {authError && (
              <p className="font-body text-[13px] text-primary">{authError}</p>
            )}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={authBusy}
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-xl bg-primary text-on-primary font-label text-[14px] font-medium hover:bg-primary-container transition-colors cursor-pointer disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                login
              </span>
              <span>{copy.signInBtn}</span>
            </button>
          </div>
        ) : !ownerAuthorized ? (
          <div className="p-gutter-xl rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-sm flex flex-col items-start gap-gutter-md max-w-xl">
            <div className="w-12 h-12 rounded-xl bg-surface-container-low text-tertiary flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                lock
              </span>
            </div>
            <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-on-surface">
              {copy.wrongAccountTitle}
            </h2>
            <p className="font-body text-[14px] leading-[21px] text-on-surface-variant">
              {copy.wrongAccountDesc}
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={authBusy}
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-xl bg-primary text-on-primary font-label text-[14px] font-medium hover:bg-primary-container transition-colors cursor-pointer"
            >
              {copy.signOutBtn}
            </button>
          </div>
        ) : (
          <>
            {/* Summary Metrics + Tabs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="p-gutter-md rounded-2xl bg-surface-container-lowest border border-outline-variant flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-label text-[12px] text-on-surface-variant">
                    {copy.unreadLabel}
                  </span>
                  <span className="font-headline text-[28px] font-bold text-primary tabular-nums">
                    {unreadRequests.length}
                  </span>
                </div>
                <span className="material-symbols-outlined text-[28px] text-primary" aria-hidden="true">
                  notifications_active
                </span>
              </div>

              <div className="p-gutter-md rounded-2xl bg-surface-container-lowest border border-outline-variant flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-label text-[12px] text-on-surface-variant">
                    {copy.totalLabel}
                  </span>
                  <span className="font-headline text-[28px] font-bold text-on-surface tabular-nums">
                    {requests.length}
                  </span>
                </div>
                <span className="material-symbols-outlined text-[28px] text-secondary" aria-hidden="true">
                  group
                </span>
              </div>
            </div>

            {/* Navigation & Filters */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('clients')}
                  className={`inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-lg font-label text-[13px] font-medium transition-colors cursor-pointer ${
                    activeTab === 'clients'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface border border-outline-variant hover:border-primary'
                  }`}
                >
                  <span>{copy.tabAllClients}</span>
                  <span className="font-mono text-[11px] tabular-nums">({requests.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('notifications')}
                  className={`inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-lg font-label text-[13px] font-medium transition-colors cursor-pointer ${
                    activeTab === 'notifications'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface border border-outline-variant hover:border-primary'
                  }`}
                >
                  <span>{copy.tabNotifications}</span>
                  <span className="font-mono text-[11px] tabular-nums">({unreadRequests.length})</span>
                </button>

                {unreadRequests.length > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 px-gutter-sm py-2 rounded-lg bg-surface-container-lowest border border-outline-variant text-primary font-label text-[12px] font-medium hover:border-primary transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      done_all
                    </span>
                    <span>{copy.markAllReadBtn}</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['all', 'new', 'contacted', 'in_progress', 'completed'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-full font-label text-[12px] font-medium border transition-colors cursor-pointer ${
                      statusFilter === st
                        ? 'bg-secondary text-on-secondary border-secondary'
                        : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:border-primary'
                    }`}
                  >
                    {st === 'all' ? copy.filterAll : copy.statusNames[st]}
                  </button>
                ))}
              </div>
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant flex items-center justify-between gap-2 text-[13px] text-primary">
                <span>{actionError}</span>
                <button
                  type="button"
                  onClick={onRetrySubscription}
                  className="underline font-medium cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Client List */}
            {visibleRequests.length === 0 ? (
              <div className="p-gutter-xl rounded-2xl bg-surface-container-lowest border border-outline-variant text-center flex flex-col items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-[32px] text-on-surface-variant" aria-hidden="true">
                  inbox
                </span>
                <p className="font-body text-[14px] text-on-surface-variant max-w-md">
                  {activeTab === 'notifications' ? copy.emptyNotifications : copy.emptyClients}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-md">
                {visibleRequests.map((req) => {
                  const followUpMsg = `Habari ${req.clientName}! Nimepokea maombi yako ya website "${req.websiteName}" (${req.websiteType} · ${req.businessType}). Bajeti iliyokadiriwa ni ${req.estimatedBudget} (${req.estimatedTime}). Tunaweza kuendelea hapa.`;
                  const waReplyUrl = `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encodeURIComponent(followUpMsg)}`;

                  return (
                    <article
                      key={req.id}
                      className={`p-gutter-lg rounded-2xl bg-surface-container-lowest border transition-colors flex flex-col gap-gutter-md ${
                        !req.isRead ? 'border-primary shadow-sm' : 'border-outline-variant'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-gutter-sm">
                        <div className="flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {!req.isRead && (
                              <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-mono text-[11px] font-semibold">
                                NEW
                              </span>
                            )}
                            <h2 className="font-headline text-[18px] leading-[24px] font-bold text-on-surface">
                              {req.clientName} — {req.websiteName}
                            </h2>
                          </div>
                          <span className="font-mono text-[12px] text-on-surface-variant">
                            {req.websiteType} · {req.businessType} · {req.pages} {copy.pagesLabel} ·{' '}
                            {new Date(req.createdAtMs).toLocaleString()}
                          </span>
                        </div>

                        <div className="flex flex-col items-start md:items-end gap-0.5 shrink-0">
                          <span className="font-headline text-[18px] font-bold text-primary tabular-nums">
                            {req.estimatedBudget}
                          </span>
                          <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                            {req.projectTier} · {req.estimatedTime}
                          </span>
                        </div>
                      </div>

                      {req.integrations.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {req.integrations.map((item) => (
                            <span
                              key={item}
                              className="px-2.5 py-1 rounded bg-surface-container-low text-on-surface font-mono text-[11px]"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-outline-variant text-[13px] leading-[19px]">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
                            {copy.answersLabel}
                          </span>
                          <p className="font-body text-on-surface">{req.answersSummary}</p>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
                            {copy.recommendationsLabel}
                          </span>
                          <p className="font-body text-on-surface">{req.recommendationsSummary}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                        <div className="flex flex-wrap items-center gap-gutter-xs">
                          <label className="inline-flex items-center gap-1.5 font-label text-[12px] text-on-surface-variant">
                            <span>{copy.statusLabel}:</span>
                            <select
                              value={req.status}
                              onChange={(e) =>
                                void handleStatusChange(req.id, e.target.value as ClientRequestStatus)
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-outline-variant bg-surface text-on-surface font-label text-[12px] font-medium cursor-pointer"
                            >
                              {(['new', 'contacted', 'in_progress', 'completed'] as const).map(
                                (st) => (
                                  <option key={st} value={st}>
                                    {copy.statusNames[st]}
                                  </option>
                                ),
                              )}
                            </select>
                          </label>

                          <button
                            type="button"
                            onClick={() => void handleToggleRead(req)}
                            className="px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface font-label text-[12px] font-medium hover:border-primary whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {req.isRead ? copy.markUnreadBtn : copy.markReadBtn}
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-gutter-xs shrink-0">
                          <button
                            type="button"
                            onClick={() => handleExportPdf(req)}
                            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface font-label text-[12px] font-medium hover:border-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span
                              className={`material-symbols-outlined text-[16px] ${
                                exportedId === req.id ? 'text-secondary' : 'text-primary'
                              }`}
                              aria-hidden="true"
                            >
                              {exportedId === req.id ? 'check_circle' : 'picture_as_pdf'}
                            </span>
                            <span>
                              {exportedId === req.id ? copy.exportedPdfBtn : copy.exportPdfBtn}
                            </span>
                          </button>

                          <a
                            href={waReplyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-lg bg-[#16A34A] text-white font-label text-[12px] font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              chat
                            </span>
                            <span>{copy.replyWhatsappBtn}</span>
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
