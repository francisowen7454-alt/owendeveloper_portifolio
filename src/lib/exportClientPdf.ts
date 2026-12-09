import { type LanguageCode } from '../data/translationTypes';
import { type ClientRequestRecord, OWNER_EMAIL, OWNER_WHATSAPP_NUMBER } from './firebase';

interface PdfLabels {
  docTitle: string;
  docSubtitle: string;
  recordId: string;
  exportedAt: string;
  createdAt: string;
  status: string;
  clientName: string;
  websiteName: string;
  websiteType: string;
  businessSector: string;
  pagesCount: string;
  projectTier: string;
  estimatedBudget: string;
  estimatedTime: string;
  integrationsHeading: string;
  noIntegrations: string;
  answersHeading: string;
  recommendationsHeading: string;
  footerNote: string;
}

const PDF_LABELS: Record<'en' | 'sw' | 'fr' | 'es' | 'pt' | 'de', PdfLabels> = {
  en: {
    docTitle: 'OWEN DEVELOPER',
    docSubtitle: 'Website Generation Client Request Record',
    recordId: 'Record ID',
    exportedAt: 'Exported',
    createdAt: 'Submitted',
    status: 'Status',
    clientName: 'Client Name',
    websiteName: 'Website / Brand',
    websiteType: 'Website Type',
    businessSector: 'Business Sector',
    pagesCount: 'Pages Configured',
    projectTier: 'Project Tier',
    estimatedBudget: 'Estimated Budget',
    estimatedTime: 'Estimated Delivery',
    integrationsHeading: 'Selected Integrations',
    noIntegrations: 'Core static pages only (no extra integrations)',
    answersHeading: 'Client Answers & Desired Behavior',
    recommendationsHeading: 'System Recommendations (Add & Trim)',
    footerNote: `Offline Record | ${OWNER_EMAIL} | WhatsApp: +${OWNER_WHATSAPP_NUMBER}`,
  },
  sw: {
    docTitle: 'OWEN DEVELOPER',
    docSubtitle: 'Kumbukumbu ya Maombi ya Mteja (Website Generation)',
    recordId: 'Namba ya Kumbukumbu',
    exportedAt: 'Imetolewa',
    createdAt: 'Tarehe ya Ombi',
    status: 'Hali',
    clientName: 'Jina la Mteja',
    websiteName: 'Jina la Website',
    websiteType: 'Aina ya Website',
    businessSector: 'Aina ya Biashara',
    pagesCount: 'Idadi ya Kurasa',
    projectTier: 'Daraja la Mradi',
    estimatedBudget: 'Makadirio ya Bajeti',
    estimatedTime: 'Muda wa Kukamilika',
    integrationsHeading: 'Miunganisho Iliyochaguliwa',
    noIntegrations: 'Kurasa za msingi pekee',
    answersHeading: 'Majibu & Maelezo ya Mteja',
    recommendationsHeading: 'Mapendekezo ya Mfumo (Kuongeza & Kupunguza)',
    footerNote: `Kumbukumbu ya Nje ya Mtandao | ${OWNER_EMAIL} | WhatsApp: +${OWNER_WHATSAPP_NUMBER}`,
  },
  fr: {
    docTitle: 'OWEN DEVELOPER',
    docSubtitle: 'Dossier Client - Generation de Site Web',
    recordId: 'Reference',
    exportedAt: 'Exporte le',
    createdAt: 'Soumis le',
    status: 'Statut',
    clientName: 'Nom du Client',
    websiteName: 'Nom du Site',
    websiteType: 'Type de Site',
    businessSector: 'Secteur',
    pagesCount: 'Pages',
    projectTier: 'Niveau',
    estimatedBudget: 'Budget Estime',
    estimatedTime: 'Delai Estime',
    integrationsHeading: 'Integrations Selectionnees',
    noIntegrations: 'Pages statiques de base uniquement',
    answersHeading: 'Reponses & Notes du Client',
    recommendationsHeading: 'Recommandations du Systeme',
    footerNote: `Archive Hors Ligne | ${OWNER_EMAIL} | WhatsApp: +${OWNER_WHATSAPP_NUMBER}`,
  },
  es: {
    docTitle: 'OWEN DEVELOPER',
    docSubtitle: 'Registro de Solicitud de Sitio Web',
    recordId: 'ID de Registro',
    exportedAt: 'Exportado',
    createdAt: 'Enviado',
    status: 'Estado',
    clientName: 'Cliente',
    websiteName: 'Nombre de la Web',
    websiteType: 'Tipo de Web',
    businessSector: 'Sector',
    pagesCount: 'Paginas',
    projectTier: 'Nivel',
    estimatedBudget: 'Presupuesto Estimado',
    estimatedTime: 'Tiempo Estimado',
    integrationsHeading: 'Integraciones Seleccionadas',
    noIntegrations: 'Solo paginas base',
    answersHeading: 'Respuestas y Notas del Cliente',
    recommendationsHeading: 'Recomendaciones del Sistema',
    footerNote: `Registro Sin Conexion | ${OWNER_EMAIL} | WhatsApp: +${OWNER_WHATSAPP_NUMBER}`,
  },
  pt: {
    docTitle: 'OWEN DEVELOPER',
    docSubtitle: 'Registro de Solicitacao de Site',
    recordId: 'ID do Registro',
    exportedAt: 'Exportado em',
    createdAt: 'Enviado em',
    status: 'Status',
    clientName: 'Cliente',
    websiteName: 'Nome do Site',
    websiteType: 'Tipo de Site',
    businessSector: 'Setor',
    pagesCount: 'Paginas',
    projectTier: 'Nivel',
    estimatedBudget: 'Orcamento Estimado',
    estimatedTime: 'Prazo Estimado',
    integrationsHeading: 'Integracoes Selecionadas',
    noIntegrations: 'Apenas paginas base',
    answersHeading: 'Respostas e Notas do Cliente',
    recommendationsHeading: 'Recomendacoes do Sistema',
    footerNote: `Arquivo Offline | ${OWNER_EMAIL} | WhatsApp: +${OWNER_WHATSAPP_NUMBER}`,
  },
  de: {
    docTitle: 'OWEN DEVELOPER',
    docSubtitle: 'Kundenanfrage-Dokumentation (Website-Generierung)',
    recordId: 'Datensatz-ID',
    exportedAt: 'Exportiert',
    createdAt: 'Eingegangen',
    status: 'Status',
    clientName: 'Kunde',
    websiteName: 'Website-Name',
    websiteType: 'Website-Typ',
    businessSector: 'Branche',
    pagesCount: 'Seiten',
    projectTier: 'Stufe',
    estimatedBudget: 'Geschaetztes Budget',
    estimatedTime: 'Lieferzeit',
    integrationsHeading: 'Gewaehlte Integrationen',
    noIntegrations: 'Nur Basisseiten',
    answersHeading: 'Antworten & Kundennotizen',
    recommendationsHeading: 'Systemempfehlungen',
    footerNote: `Offline-Archiv | ${OWNER_EMAIL} | WhatsApp: +${OWNER_WHATSAPP_NUMBER}`,
  },
};

function sanitizePdfText(value: string): string {
  return value
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2192/g, '->')
    .replace(/\u00B7/g, '|')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\xFF\n]/g, '?');
}

function toSafeSlug(value: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'client-record';
}

function getPdfLabels(lang: LanguageCode): PdfLabels {
  if (lang === 'sw' || lang === 'fr' || lang === 'es' || lang === 'pt' || lang === 'de') {
    return PDF_LABELS[lang];
  }
  return PDF_LABELS.en;
}

export async function exportClientRequestPdf(req: ClientRequestRecord, lang: LanguageCode): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const labels = getPdfLabels(lang);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;

  // Header Banner
  doc.setFillColor(47, 43, 128);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(labels.docTitle, margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(sanitizePdfText(labels.docSubtitle), margin, 22);

  doc.setFontSize(8.5);
  doc.text(
    sanitizePdfText(`${labels.recordId}: ${req.id}  |  ${labels.exportedAt}: ${new Date().toLocaleString()}`),
    margin,
    29,
  );

  let y = 44;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 20) {
      doc.addPage();
      y = 20;
    }
  };

  // Highlighted Estimate Banner
  doc.setFillColor(245, 245, 252);
  doc.setDrawColor(210, 212, 232);
  doc.roundedRect(margin, y, contentWidth, 22, 2.5, 2.5, 'FD');

  doc.setTextColor(80, 82, 102);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(sanitizePdfText(labels.estimatedBudget.toUpperCase()), margin + 5, y + 7);
  doc.text(sanitizePdfText(labels.estimatedTime.toUpperCase()), margin + contentWidth * 0.45, y + 7);
  doc.text(sanitizePdfText(labels.projectTier.toUpperCase()), margin + contentWidth * 0.78, y + 7);

  doc.setTextColor(47, 43, 128);
  doc.setFontSize(12);
  doc.text(sanitizePdfText(req.estimatedBudget), margin + 5, y + 16);

  doc.setTextColor(24, 24, 32);
  doc.setFontSize(11);
  doc.text(sanitizePdfText(req.estimatedTime), margin + contentWidth * 0.45, y + 16);
  doc.text(sanitizePdfText(req.projectTier), margin + contentWidth * 0.78, y + 16);

  y += 30;

  // Two-column Client & Scope Details Grid
  const detailRows: Array<[string, string]> = [
    [labels.clientName, req.clientName],
    [labels.websiteName, req.websiteName],
    [labels.websiteType, req.websiteType],
    [labels.businessSector, req.businessType],
    [labels.pagesCount, String(req.pages)],
    [labels.status, req.status.replace('_', ' ').toUpperCase()],
    [labels.createdAt, new Date(req.createdAtMs).toLocaleString()],
  ];

  const colGap = 6;
  const colWidth = (contentWidth - colGap) / 2;

  for (let i = 0; i < detailRows.length; i += 2) {
    ensureSpace(16);
    const left = detailRows[i];
    const right = detailRows[i + 1];

    const renderCell = (pair: [string, string], x: number) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(100, 104, 120);
      doc.text(sanitizePdfText(pair[0]), x, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(20, 20, 28);
      const cellLines = doc.splitTextToSize(sanitizePdfText(pair[1]), colWidth - 2) as string[];
      doc.text(cellLines[0] ?? '', x, y + 5.5);

      doc.setDrawColor(232, 234, 242);
      doc.line(x, y + 9, x + colWidth, y + 9);
    };

    renderCell(left, margin);
    if (right) {
      renderCell(right, margin + colWidth + colGap);
    }
    y += 14;
  }

  y += 2;

  const renderTextSection = (heading: string, bodyText: string) => {
    const safeBody = sanitizePdfText(bodyText);
    const lines = doc.splitTextToSize(safeBody, contentWidth - 8) as string[];
    const boxHeight = Math.max(16, lines.length * 5.2 + 12);

    ensureSpace(boxHeight + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(47, 43, 128);
    doc.text(sanitizePdfText(heading), margin, y);
    y += 3.5;

    doc.setFillColor(250, 250, 253);
    doc.setDrawColor(225, 227, 238);
    doc.roundedRect(margin, y, contentWidth, boxHeight - 3.5, 2, 2, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(35, 37, 48);
    doc.text(lines, margin + 4, y + 6.5);

    y += boxHeight + 3;
  };

  const integrationsText =
    req.integrations.length > 0 ? req.integrations.join(' | ') : labels.noIntegrations;

  renderTextSection(labels.integrationsHeading, integrationsText);
  renderTextSection(labels.answersHeading, req.answersSummary);
  renderTextSection(labels.recommendationsHeading, req.recommendationsSummary);

  // Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(225, 227, 238);
    doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(115, 118, 134);
    doc.text(sanitizePdfText(labels.footerNote), margin, pageHeight - 9);
    doc.text(`${p} / ${totalPages}`, pageWidth - margin, pageHeight - 9, { align: 'right' });
  }

  const fileName = `client-${toSafeSlug(req.clientName)}-${toSafeSlug(req.websiteName)}-${req.id.slice(0, 6)}.pdf`;
  doc.save(fileName);
}
