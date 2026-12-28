import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { apiRequest } from '@/api/service';

const formatDateTime = (date = new Date()) => {
  return date.toLocaleString('es-CL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatDateShort = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('es-CL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

const getFileDateStamp = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * Obtiene el conteo y detalle de íconos subidos por cada empresa.
 */
export async function fetchIconReportData(companies = []) {
  const results = await Promise.all(
    companies.map(async (company) => {
      const res = await apiRequest(`iconos?targetEmpresaId=${company.id}`);
      const iconos = res?.success && Array.isArray(res.iconos) ? res.iconos : [];

      let totalClicks = 0;
      let latestDate = null;

      for (const icon of iconos) {
        totalClicks += Number(icon.clicks || 0);
        if (icon.fechaSubida) {
          const d = new Date(icon.fechaSubida);
          if (!Number.isNaN(d.getTime()) && (!latestDate || d > latestDate)) {
            latestDate = d;
          }
        }
      }

      return {
        empresaId: company.id,
        empresaNombre: company.nombre || 'Sin nombre',
        totalIconos: iconos.length,
        totalClicks,
        ultimaSubida: latestDate ? formatDateShort(latestDate) : '—',
        iconos,
      };
    })
  );

  // Ordenar por cantidad de íconos descendente
  results.sort((a, b) => b.totalIconos - a.totalIconos);

  const totalIconos = results.reduce((acc, r) => acc + r.totalIconos, 0);
  const totalClicks = results.reduce((acc, r) => acc + r.totalClicks, 0);

  return {
    fechaGeneracion: formatDateTime(),
    totalEmpresas: results.length,
    totalIconos,
    totalClicks,
    empresas: results,
  };
}

/**
 * Exporta el reporte de íconos a un archivo Excel (.xlsx).
 */
export function exportReportToExcel(reportData, tenantName = 'Panel Administrativo') {
  const wb = XLSX.utils.book_new();

  // Hoja 1: Resumen por Empresa
  const summaryRows = [
    ['REPORTE DE ÍCONOS SUBIDOS'],
    ['Sistema:', tenantName],
    ['Fecha de generación:', reportData.fechaGeneracion],
    ['Total de Empresas:', reportData.totalEmpresas],
    ['Total de Íconos Subidos:', reportData.totalIconos],
    ['Total de Copias:', reportData.totalClicks],
    [],
    ['Empresa', 'Cantidad de Íconos', 'Copias Totales', 'Última Subida'],
    ...reportData.empresas.map((e) => [
      e.empresaNombre,
      e.totalIconos,
      e.totalClicks,
      e.ultimaSubida,
    ]),
    ['TOTAL', reportData.totalIconos, reportData.totalClicks, ''],
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [
    { wch: 32 },
    { wch: 20 },
    { wch: 18 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen por Empresa');

  // Hoja 2: Detalle de Íconos
  const detailRows = [
    ['Empresa', 'Etiqueta', 'Subido Por', 'Fecha de Subida', 'Copias', 'URL'],
  ];

  for (const emp of reportData.empresas) {
    for (const icon of emp.iconos) {
      detailRows.push([
        emp.empresaNombre,
        icon.etiqueta || 'Sin etiqueta',
        icon.subidoPor || '—',
        formatDateShort(icon.fechaSubida),
        Number(icon.clicks || 0),
        icon.url || '',
      ]);
    }
  }

  const wsDetail = XLSX.utils.aoa_to_sheet(detailRows);
  wsDetail['!cols'] = [
    { wch: 26 },
    { wch: 28 },
    { wch: 28 },
    { wch: 16 },
    { wch: 10 },
    { wch: 50 },
  ];
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Detalle de Íconos');

  XLSX.writeFile(wb, `reporte-iconos-${getFileDateStamp()}.xlsx`);
}

/**
 * Exporta el reporte de íconos a un archivo PDF (.pdf).
 */
export function exportReportToPdf(reportData, tenantName = 'Panel Administrativo') {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Encabezado con color corporativo
  doc.setFillColor(79, 70, 229); // Indigo 600
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Reporte de Íconos Subidos', 14, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`${tenantName}  •  Generado el ${reportData.fechaGeneracion}`, 14, 25);

  // Tarjetas KPI resumen
  const cardY = 42;
  const cardW = (pageWidth - 28 - 10) / 3;
  const cards = [
    { label: 'TOTAL ÍCONOS', value: reportData.totalIconos.toLocaleString('es-CL') },
    { label: 'EMPRESAS', value: reportData.totalEmpresas.toLocaleString('es-CL') },
    { label: 'COPIAS TOTALES', value: reportData.totalClicks.toLocaleString('es-CL') },
  ];

  cards.forEach((card, idx) => {
    const x = 14 + idx * (cardW + 5);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, cardY, cardW, 20, 2, 2, 'FD');

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(card.label, x + 4, cardY + 7);

    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(card.value, x + 4, cardY + 16);
  });

  // Tabla por empresa
  autoTable(doc, {
    startY: 70,
    head: [['Empresa', 'Íconos Subidos', 'Copias Totales', 'Última Subida']],
    body: reportData.empresas.map((e) => [
      e.empresaNombre,
      e.totalIconos.toLocaleString('es-CL'),
      e.totalClicks.toLocaleString('es-CL'),
      e.ultimaSubida,
    ]),
    foot: [[
      'TOTAL',
      reportData.totalIconos.toLocaleString('es-CL'),
      reportData.totalClicks.toLocaleString('es-CL'),
      '—',
    ]],
    theme: 'grid',
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 9,
    },
    footStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [51, 65, 85],
    },
    columnStyles: {
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'center' },
    },
    margin: { left: 14, right: 14 },
  });

  // Pie de página con numeración
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Página ${i} de ${pageCount}`,
      pageWidth - 14,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'right' }
    );
  }

  doc.save(`reporte-iconos-${getFileDateStamp()}.pdf`);
}

const detectIconFormat = (icon) => {
  const ext = (icon.extension || '').trim().toLowerCase();
  if (ext && ext !== 'url') return ext.toUpperCase();
  if (icon.url) {
    try {
      const pathname = new URL(icon.url).pathname;
      const match = pathname.match(/\.([a-zA-Z0-9]+)$/);
      if (match) return match[1].toUpperCase();
    } catch {
      // ignore invalid URL
    }
  }
  return 'IMG/URL';
};

/**
 * Construye las estadísticas y listado completo de íconos para una sola empresa.
 */
export function buildCompanyReportData(companyName, icons = [], folders = []) {
  const folderMap = new Map(folders.map((f) => [f.id, f.nombre]));

  const byFolderMap = new Map();
  for (const f of folders) {
    byFolderMap.set(f.id, {
      carpetaId: f.id,
      carpetaNombre: f.nombre,
      totalIconos: 0,
      totalClicks: 0,
    });
  }

  const byFormatMap = new Map();
  let totalClicks = 0;

  const detailedIcons = icons.map((icon, idx) => {
    const clicks = Number(icon.clicks || 0);
    totalClicks += clicks;

    const carpetaNombre = folderMap.get(icon.carpetaId) || 'Sin carpeta';
    const formato = detectIconFormat(icon);

    // Acumular por carpeta
    const fKey = icon.carpetaId ?? '__sin_carpeta__';
    if (!byFolderMap.has(fKey)) {
      byFolderMap.set(fKey, {
        carpetaId: fKey,
        carpetaNombre,
        totalIconos: 0,
        totalClicks: 0,
      });
    }
    const fEntry = byFolderMap.get(fKey);
    fEntry.totalIconos += 1;
    fEntry.totalClicks += clicks;

    // Acumular por formato
    byFormatMap.set(formato, (byFormatMap.get(formato) || 0) + 1);

    return {
      index: idx + 1,
      id: icon.id,
      etiqueta: icon.etiqueta || 'Sin etiqueta',
      carpetaNombre,
      formato,
      subidoPor: icon.subidoPor || '—',
      fechaSubida: formatDateShort(icon.fechaSubida),
      clicks,
      url: icon.url || '',
    };
  });

  const porCarpeta = Array.from(byFolderMap.values()).sort(
    (a, b) => b.totalIconos - a.totalIconos
  );

  const porFormato = Array.from(byFormatMap.entries())
    .map(([formato, cantidad]) => ({
      formato,
      cantidad,
      porcentaje: icons.length > 0 ? ((cantidad / icons.length) * 100).toFixed(1) : '0.0',
    }))
    .sort((a, b) => b.cantidad - a.cantidad);

  return {
    empresaNombre: companyName || 'Empresa',
    fechaGeneracion: formatDateTime(),
    totalIconos: icons.length,
    totalCarpetas: folders.length,
    totalClicks,
    porCarpeta,
    porFormato,
    iconos: detailedIcons,
  };
}

const slugify = (text) =>
  (text || 'empresa')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

/**
 * Exporta el reporte de una empresa a Excel (.xlsx):
 * - Hoja 1: Estadísticas de íconos e imágenes (resumen, por formato y por carpeta)
 * - Hoja 2: Todos los íconos subidos
 */
export function exportCompanyReportToExcel(report) {
  const wb = XLSX.utils.book_new();

  // Hoja 1: Estadísticas
  const statsRows = [
    [`REPORTE DE ÍCONOS E IMÁGENES — ${report.empresaNombre.toUpperCase()}`],
    ['Empresa:', report.empresaNombre],
    ['Fecha de generación:', report.fechaGeneracion],
    [],
    ['RESUMEN GENERAL'],
    ['Total de Íconos e Imágenes Subidos', report.totalIconos],
    ['Total de Carpetas', report.totalCarpetas],
    ['Total de Copias / Clics', report.totalClicks],
    [],
    ['ESTADÍSTICAS POR FORMATO'],
    ['Formato', 'Cantidad', 'Porcentaje'],
    ...report.porFormato.map((f) => [f.formato, f.cantidad, `${f.porcentaje}%`]),
    [],
    ['ESTADÍSTICAS POR CARPETA'],
    ['Carpeta', 'Cantidad de Íconos', 'Copias Totales'],
    ...report.porCarpeta.map((c) => [c.carpetaNombre, c.totalIconos, c.totalClicks]),
    ['TOTAL', report.totalIconos, report.totalClicks],
  ];

  const wsStats = XLSX.utils.aoa_to_sheet(statsRows);
  wsStats['!cols'] = [{ wch: 36 }, { wch: 20 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsStats, 'Estadísticas');

  // Hoja 2: Todos los íconos subidos
  const iconsRows = [
    ['#', 'Etiqueta', 'Carpeta', 'Formato', 'Subido Por', 'Fecha de Subida', 'Copias', 'URL'],
    ...report.iconos.map((i) => [
      i.index,
      i.etiqueta,
      i.carpetaNombre,
      i.formato,
      i.subidoPor,
      i.fechaSubida,
      i.clicks,
      i.url,
    ]),
  ];

  const wsIcons = XLSX.utils.aoa_to_sheet(iconsRows);
  wsIcons['!cols'] = [
    { wch: 6 },
    { wch: 28 },
    { wch: 24 },
    { wch: 12 },
    { wch: 28 },
    { wch: 16 },
    { wch: 10 },
    { wch: 52 },
  ];
  XLSX.utils.book_append_sheet(wb, wsIcons, 'Todos los Íconos');

  XLSX.writeFile(wb, `reporte-${slugify(report.empresaNombre)}-${getFileDateStamp()}.xlsx`);
}

/**
 * Exporta el reporte de una empresa a PDF (.pdf):
 * - Página 1: Estadísticas de íconos e imágenes (KPIs, por formato y por carpeta)
 * - Página 2 en adelante: Listado completo de todos los íconos subidos
 */
export function exportCompanyReportToPdf(report) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // ── PÁGINA 1: ESTADÍSTICAS DE ÍCONOS E IMÁGENES ───────────────────
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, pageWidth, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(`Reporte de Íconos e Imágenes`, 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Empresa: ${report.empresaNombre}  •  Generado el ${report.fechaGeneracion}`, 14, 24);
  doc.setFontSize(8.5);
  doc.text('Página 1: Estadísticas generales, distribución por formato y por carpeta', 14, 31);

  // Tarjetas KPI
  const cardY = 44;
  const cardW = (pageWidth - 28 - 10) / 3;
  const cards = [
    { label: 'ÍCONOS E IMÁGENES', value: report.totalIconos.toLocaleString('es-CL') },
    { label: 'CARPETAS', value: report.totalCarpetas.toLocaleString('es-CL') },
    { label: 'COPIAS TOTALES', value: report.totalClicks.toLocaleString('es-CL') },
  ];

  cards.forEach((card, idx) => {
    const x = 14 + idx * (cardW + 5);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, cardY, cardW, 20, 2, 2, 'FD');

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(card.label, x + 4, cardY + 7);

    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(card.value, x + 4, cardY + 16);
  });

  // Sección: Distribución por formato
  let nextY = 73;
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Estadísticas por Formato', 14, nextY);

  autoTable(doc, {
    startY: nextY + 3,
    head: [['Formato', 'Cantidad', 'Porcentaje']],
    body: report.porFormato.length
      ? report.porFormato.map((f) => [f.formato, f.cantidad.toLocaleString('es-CL'), `${f.porcentaje}%`])
      : [['Sin registros', '0', '0%']],
    theme: 'grid',
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontSize: 8.5, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8.5, textColor: [51, 65, 85] },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
    margin: { left: 14, right: 14 },
  });

  // Sección: Distribución por carpeta
  nextY = (doc.lastAutoTable?.finalY || 110) + 10;
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Estadísticas por Carpeta', 14, nextY);

  autoTable(doc, {
    startY: nextY + 3,
    head: [['Carpeta', 'Íconos Subidos', 'Copias Totales']],
    body: report.porCarpeta.length
      ? report.porCarpeta.map((c) => [
          c.carpetaNombre,
          c.totalIconos.toLocaleString('es-CL'),
          c.totalClicks.toLocaleString('es-CL'),
        ])
      : [['Sin carpetas', '0', '0']],
    foot: [[
      'TOTAL',
      report.totalIconos.toLocaleString('es-CL'),
      report.totalClicks.toLocaleString('es-CL'),
    ]],
    theme: 'grid',
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontSize: 8.5, fontStyle: 'bold' },
    footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontSize: 8.5, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8.5, textColor: [51, 65, 85] },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
    margin: { left: 14, right: 14 },
  });

  // ── PÁGINA 2+: LISTADO COMPLETO DE TODOS LOS ÍCONOS SUBIDOS ───────
  doc.addPage();

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`Listado Completo de Íconos Subidos (${report.totalIconos})`, 14, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Empresa: ${report.empresaNombre}`, 14, 22);

  autoTable(doc, {
    startY: 27,
    head: [['#', 'Etiqueta', 'Carpeta', 'Formato', 'Subido Por', 'Fecha', 'Copias']],
    body: report.iconos.length
      ? report.iconos.map((i) => [
          i.index,
          i.etiqueta,
          i.carpetaNombre,
          i.formato,
          i.subidoPor,
          i.fechaSubida,
          i.clicks.toLocaleString('es-CL'),
        ])
      : [['—', 'No hay íconos subidos', '—', '—', '—', '—', '0']],
    theme: 'striped',
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 7.5, textColor: [51, 65, 85] },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      3: { halign: 'center', cellWidth: 18 },
      5: { halign: 'center', cellWidth: 20 },
      6: { halign: 'right', cellWidth: 15 },
    },
    margin: { left: 14, right: 14 },
  });

  // Numeración de páginas
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `${report.empresaNombre}  •  Página ${i} de ${pageCount}`,
      pageWidth - 14,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'right' }
    );
  }

  doc.save(`reporte-${slugify(report.empresaNombre)}-${getFileDateStamp()}.pdf`);
}
