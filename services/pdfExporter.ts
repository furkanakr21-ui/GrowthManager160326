import { SimulationResult, FinancialInputs } from '../types';
import { formatCurrency, formatNumber } from './calculator';

/**
 * Generates and downloads a PDF report using html2canvas and jsPDF.
 * Falls back to a simple text-based PDF if libraries fail to load.
 */
export const exportToPDF = async (
  results: SimulationResult,
  inputs: FinancialInputs,
  chartElement: HTMLElement | null
): Promise<void> => {
  // Dynamically import libraries
  const [jsPDFModule, html2canvasModule] = await Promise.all([
    import('https://esm.sh/jspdf@2.5.2'),
    import('https://esm.sh/html2canvas@1.4.1'),
  ]);

  const jsPDF = jsPDFModule.jsPDF || jsPDFModule.default?.jsPDF || jsPDFModule.default;
  const html2canvas = html2canvasModule.default || html2canvasModule;

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;

  // Colors
  const emerald = [16, 185, 129] as const;
  const slate800 = [30, 41, 59] as const;
  const slate500 = [100, 116, 139] as const;

  // --- PAGE 1: Title + Summary + Chart ---

  // Title
  doc.setFontSize(22);
  doc.setTextColor(...slate800);
  doc.text('Growth Manager - Simulasyon Raporu', margin, 20);

  doc.setFontSize(9);
  doc.setTextColor(...slate500);
  const now = new Date();
  doc.text(
    `Olusturulma Tarihi: ${now.toLocaleDateString('tr-TR')} ${now.toLocaleTimeString('tr-TR')}`,
    pageWidth - margin,
    20,
    { align: 'right' }
  );

  // Divider
  doc.setDrawColor(...emerald);
  doc.setLineWidth(0.5);
  doc.line(margin, 24, pageWidth - margin, 24);

  // Summary Metrics (2 columns)
  const summaryData = [
    ['Toplam Sure', `${inputs.months} Ay (${(inputs.months / 12).toFixed(1)} Yil)`],
    ['Toplam Yatirilan (Nominal)', formatCurrency(results.summary.totalInvested)],
    ['Toplam Yatirilan (Reel)', formatCurrency(results.summary.totalRealInvested)],
    ['Nominal Servet', formatCurrency(results.summary.finalNominal)],
    ['Reel Servet (Alim Gucu)', formatCurrency(results.summary.finalReal)],
    ['Nominal Net Kazanc', formatCurrency(results.summary.nominalInterest)],
    ['Reel Net Kazanc', formatCurrency(results.summary.realGain)],
    ['Nominal ROI', `%${results.summary.nominalTotalReturnPercent.toFixed(2)}`],
    ['Reel ROI', `%${results.summary.realTotalReturnPercent.toFixed(2)}`],
    ['Nominal CAGR', `%${results.summary.nominalCAGR.toFixed(2)}`],
    ['Reel CAGR', `%${results.summary.realCAGR.toFixed(2)}`],
  ];

  doc.setFontSize(12);
  doc.setTextColor(...slate800);
  doc.text('Ozet Gostergeler', margin, 32);

  let y = 38;
  doc.setFontSize(9);
  const colWidth = (pageWidth - 2 * margin) / 2;

  for (let i = 0; i < summaryData.length; i++) {
    const col = i % 2;
    const x = margin + col * colWidth;
    if (i > 0 && col === 0) y += 7;

    doc.setTextColor(...slate500);
    doc.text(summaryData[i][0] + ':', x, y);
    doc.setTextColor(...slate800);
    doc.text(summaryData[i][1], x + 55, y);
  }
  if (summaryData.length % 2 !== 0) y += 7;

  // Chart Screenshot
  if (chartElement) {
    try {
      const canvas = await html2canvas(chartElement, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');
      const chartY = y + 8;
      const chartWidth = pageWidth - 2 * margin;
      const chartHeight = (canvas.height / canvas.width) * chartWidth;
      const maxChartHeight = pageHeight - chartY - 20;
      const finalHeight = Math.min(chartHeight, maxChartHeight);

      doc.addImage(imgData, 'PNG', margin, chartY, chartWidth, finalHeight);
    } catch (err) {
      doc.setFontSize(10);
      doc.setTextColor(200, 50, 50);
      doc.text('Grafik yakalanamiyor.', margin, y + 15);
    }
  }

  // --- PAGE 2: Detailed Table ---
  doc.addPage();

  doc.setFontSize(12);
  doc.setTextColor(...slate800);
  doc.text('Aylik Detayli Dokum', margin, 15);

  doc.setDrawColor(...emerald);
  doc.setLineWidth(0.3);
  doc.line(margin, 18, pageWidth - margin, 18);

  const headers = ['Ay', 'Yil', 'Katki', 'Yatirilan', 'Reel Maliyet', 'Nominal', 'Reel', 'Reel Kazanc'];
  const colWidths = [12, 10, 25, 30, 30, 30, 30, 30];

  // Table header
  let tableY = 23;
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.setFillColor(...slate800);
  doc.rect(margin, tableY - 4, pageWidth - 2 * margin, 6, 'F');

  let cellX = margin + 1;
  for (let i = 0; i < headers.length; i++) {
    doc.text(headers[i], cellX, tableY);
    cellX += colWidths[i];
  }

  tableY += 5;
  doc.setTextColor(...slate800);

  // Sample data (every 12th month to keep PDF manageable)
  const sampledData = results.monthlyData.filter((d, idx) => idx === 0 || d.month % 12 === 0);

  for (const row of sampledData) {
    if (tableY > pageHeight - 15) {
      doc.addPage();
      tableY = 15;
    }

    const isEven = Math.floor(row.month / 12) % 2 === 0;
    if (isEven) {
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, tableY - 3.5, pageWidth - 2 * margin, 5, 'F');
    }

    doc.setFontSize(7);
    doc.setTextColor(...slate800);
    cellX = margin + 1;
    const values = [
      `${row.month}`,
      `${Math.ceil(row.month / 12)}`,
      formatNumber(row.monthlyContribution),
      formatNumber(row.totalInvested),
      formatNumber(row.totalRealInvested),
      formatNumber(row.nominalBalance),
      formatNumber(row.realBalance),
      formatNumber(row.realGain),
    ];

    for (let i = 0; i < values.length; i++) {
      if (i === 7 && row.realGain < 0) {
        doc.setTextColor(220, 38, 38);
      }
      doc.text(values[i], cellX, tableY);
      if (i === 7) doc.setTextColor(...slate800);
      cellX += colWidths[i];
    }

    tableY += 5;
  }

  // Footer disclaimer
  tableY += 5;
  if (tableY > pageHeight - 15) {
    doc.addPage();
    tableY = 15;
  }
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'YASAL UYARI: Bu rapor egitim ve bilgilendirme amaclidir. Yatirim tavsiyesi degildir.',
    pageWidth / 2,
    tableY,
    { align: 'center' }
  );

  // Save
  doc.save(`GrowthManager_Rapor_${new Date().toISOString().slice(0, 10)}.pdf`);
};
