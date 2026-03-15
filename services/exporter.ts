
import { SimulationResult } from '../types';
import XLSX from 'xlsx-js-style';

/**
 * Creates and downloads a professionally styled Excel report.
 */
export const exportToExcel = (results: SimulationResult) => {
  const { monthlyData, summary } = results;
  const now = new Date();
  const formattedDate = now.toLocaleDateString('tr-TR') + ' ' + now.toLocaleTimeString('tr-TR');

  // --- 1. Define Visual Constants (RGB Hex without #) ---
  const COLORS = {
    primaryBg: "064E3B", // Dark Emerald (Title Background)
    primaryText: "FFFFFF",
    headerBg: "334155", // Slate 700 (Table Headers)
    headerText: "FFFFFF",
    zebraOdd: "FFFFFF",
    zebraEven: "F1F5F9", // Slate 100
    success: "059669", // Emerald 600
    danger: "DC2626", // Red 600
    textDark: "1E293B", // Slate 800
    textLight: "64748B", // Slate 500
    border: "CBD5E1" // Slate 300
  };

  const STYLES = {
    title: {
      font: { name: "Calibri", sz: 18, bold: true, color: { rgb: COLORS.primaryText } },
      fill: { fgColor: { rgb: COLORS.primaryBg } },
      alignment: { horizontal: "center", vertical: "center" }
    },
    subTitle: {
      font: { name: "Calibri", sz: 10, italic: true, color: { rgb: COLORS.textLight } },
      alignment: { horizontal: "right" }
    },
    sectionHeader: {
      font: { name: "Calibri", sz: 12, bold: true, color: { rgb: COLORS.textDark } },
      border: { bottom: { style: "medium", color: { rgb: COLORS.primaryBg } } }
    },
    tableHeader: {
      font: { name: "Calibri", sz: 11, bold: true, color: { rgb: COLORS.headerText } },
      fill: { fgColor: { rgb: COLORS.headerBg } },
      alignment: { horizontal: "center", vertical: "center" },
      border: { 
        top: { style: "thin", color: { rgb: COLORS.border } },
        bottom: { style: "thin", color: { rgb: COLORS.border } },
        left: { style: "thin", color: { rgb: COLORS.border } },
        right: { style: "thin", color: { rgb: COLORS.border } }
      }
    },
    cellBase: {
      font: { name: "Calibri", sz: 11, color: { rgb: COLORS.textDark } },
      border: { 
        bottom: { style: "thin", color: { rgb: COLORS.border } },
        right: { style: "thin", color: { rgb: COLORS.border } },
        left: { style: "thin", color: { rgb: COLORS.border } }
      }
    },
    disclaimer: {
        font: { name: "Calibri", sz: 9, italic: true, color: { rgb: "94A3B8" } }, // Slate 400
        alignment: { horizontal: "center", wrapText: true }
    }
  };

  // --- 2. Data Preparation ---

  // Summary Data
  const summaryRows = [
    ["METRİK", "DEĞER"], // Header
    ["Toplam Süre", `${(monthlyData.length - 1)} Ay (${((monthlyData.length - 1) / 12).toFixed(1)} Yıl)`],
    ["Toplam Yatırılan (Nominal)", summary.totalInvested],
    ["Toplam Yatırılan (Reel Maliyet)", summary.totalRealInvested],
    ["Ulaşılan Nominal Servet", summary.finalNominal],
    ["Ulaşılan Reel Servet (Alım Gücü)", summary.finalReal],
    ["Nominal Net Kazanç", summary.nominalInterest],
    ["Reel Net Kazanç", summary.realGain],
    ["Nominal Toplam Getiri (ROI)", summary.nominalTotalReturnPercent / 100], // Pass as decimal for % format
    ["Reel Toplam Getiri (ROI)", summary.realTotalReturnPercent / 100],
    ["Yıllık Bileşik Büyüme (Nominal CAGR)", summary.nominalCAGR / 100],
    ["Yıllık Bileşik Büyüme (Reel CAGR)", summary.realCAGR / 100]
  ];

  // Detailed Data
  const tableHeaders = [
    "Yıl", "Ay", "Aylık Katkı", 
    "Toplam Yatırılan", "Reel Maliyet", 
    "Nominal Bakiye", "Reel Bakiye (Alım Gücü)", 
    "Reel Kazanç"
  ];

  const tableData = monthlyData.map(row => [
    Math.ceil(row.month / 12),
    row.month,
    row.monthlyContribution,
    row.totalInvested,
    row.totalRealInvested,
    row.nominalBalance,
    row.realBalance,
    row.realGain
  ]);

  // --- 3. Construct Layout (Array of Arrays) ---
  
  // We use 8 Columns (A-H)
  const wsData = [
    ["Wealth Growth Pro - Simülasyon Raporu", "", "", "", "", "", "", ""], // Row 0: Title
    ["", "", "", "", "", "", `Oluşturulma Tarihi: ${formattedDate}`, ""], // Row 1: Date
    ["", "", "", "", "", "", "", ""], // Row 2: Spacer
    ["ÖZET GÖSTERGELER", "", "", "", "", "", "", ""], // Row 3: Section Title
    ...summaryRows, // Rows 4...
    ["", "", "", "", "", "", "", ""], // Spacer
    ["AYLIK DETAYLI DÖKÜM", "", "", "", "", "", "", ""], // Section Title
    tableHeaders, // Table Header
    ...tableData, // Table Body
    ["", "", "", "", "", "", "", ""], // Spacer
    ["YASAL UYARI: Bu rapor eğitim ve bilgilendirme amaçlıdır. Yatırım tavsiyesi değildir.", "", "", "", "", "", "", ""] // Footer
  ];

  // --- 4. Generate Worksheet ---
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // --- 5. Apply Styling & Merges ---

  // A. Merges
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 7 } }, // Title spanning A-H
    { s: { r: 1, c: 6 }, e: { r: 1, c: 7 } }, // Date spanning G-H
    { s: { r: 3, c: 0 }, e: { r: 3, c: 1 } }, // Summary Title
    { s: { r: 4 + summaryRows.length + 2, c: 0 }, e: { r: 4 + summaryRows.length + 2, c: 3 } }, // Table Title
    { s: { r: wsData.length - 1, c: 0 }, e: { r: wsData.length - 1, c: 7 } } // Disclaimer
  ];

  // B. Styling Logic
  
  // Title (Row 0)
  if (ws["A1"]) ws["A1"].s = STYLES.title;
  // Date (Row 1)
  const dateCellRef = XLSX.utils.encode_cell({ r: 1, c: 6 });
  if (ws[dateCellRef]) ws[dateCellRef].s = STYLES.subTitle;

  // -- Summary Section --
  const summaryStartRow = 4; // Including header row
  // Section Header
  if (ws["A4"]) ws["A4"].s = STYLES.sectionHeader;

  // Summary Table Header
  ["A5", "B5"].forEach(ref => {
      if (ws[ref]) ws[ref].s = {
          ...STYLES.tableHeader,
          fill: { fgColor: { rgb: "E2E8F0" } }, // Lighter header for summary
          font: { bold: true, color: { rgb: "334155" } }
      };
  });

  // Summary Rows
  for (let i = 1; i < summaryRows.length; i++) { // Skip header
      const r = summaryStartRow + i;
      const isPct = summaryRows[i][0].toString().includes("(ROI)") || summaryRows[i][0].toString().includes("CAGR");
      
      // Label
      const cellLabel = XLSX.utils.encode_cell({ r, c: 0 });
      if (ws[cellLabel]) ws[cellLabel].s = { ...STYLES.cellBase, font: { bold: true, color: { rgb: COLORS.textLight } } };

      // Value
      const cellVal = XLSX.utils.encode_cell({ r, c: 1 });
      if (ws[cellVal]) {
          const val = summaryRows[i][1];
          let numFmt = typeof val === 'number' ? "#,##0.00 \"TL\"" : undefined;
          if (isPct) numFmt = "0.00%";

          ws[cellVal].s = { 
              ...STYLES.cellBase, 
              alignment: { horizontal: "right" },
              numFmt: numFmt,
              font: { bold: true, color: { rgb: COLORS.textDark } }
          };
      }
  }

  // -- Detailed Table Section --
  const tableTitleRow = 4 + summaryRows.length + 2;
  const tableHeaderRow = tableTitleRow + 1;
  const tableDataStart = tableHeaderRow + 1;

  // Section Header
  const tableTitleRef = XLSX.utils.encode_cell({ r: tableTitleRow, c: 0 });
  if (ws[tableTitleRef]) ws[tableTitleRef].s = STYLES.sectionHeader;

  // Table Headers
  for (let c = 0; c < tableHeaders.length; c++) {
      const ref = XLSX.utils.encode_cell({ r: tableHeaderRow, c: c });
      if (ws[ref]) ws[ref].s = STYLES.tableHeader;
  }

  // Table Data Rows
  for (let r = 0; r < tableData.length; r++) {
      const rowIndex = tableDataStart + r;
      const isEven = r % 2 === 0;
      const rowBg = isEven ? COLORS.zebraOdd : COLORS.zebraEven;

      for (let c = 0; c < tableHeaders.length; c++) {
          const ref = XLSX.utils.encode_cell({ r: rowIndex, c: c });
          if (!ws[ref]) continue;

          // Clone base style
          let cellStyle = JSON.parse(JSON.stringify(STYLES.cellBase));
          cellStyle.fill = { fgColor: { rgb: rowBg } };

          // Formatting based on column
          if (c <= 1) {
              // Year/Month
              cellStyle.alignment = { horizontal: "center" };
          } else {
              // Currency Columns
              cellStyle.numFmt = "#,##0 \"TL\"";
              
              // Specific styling for Real Gain (Column H / index 7)
              if (c === 7) {
                  const val = tableData[r][7] as number;
                  if (val > 0) {
                      cellStyle.font.color = { rgb: COLORS.success };
                      cellStyle.font.bold = true;
                  } else if (val < 0) {
                      cellStyle.font.color = { rgb: COLORS.danger };
                  }
              }
          }
          ws[ref].s = cellStyle;
      }
  }

  // Disclaimer Footer
  const disclaimerRow = wsData.length - 1;
  const disclaimerRef = XLSX.utils.encode_cell({ r: disclaimerRow, c: 0 });
  if (ws[disclaimerRef]) ws[disclaimerRef].s = STYLES.disclaimer;

  // --- 6. Set Column Widths ---
  ws['!cols'] = [
    { wch: 8 },  // Yıl
    { wch: 8 },  // Ay
    { wch: 18 }, // Aylık Katkı
    { wch: 22 }, // Toplam Yatırılan
    { wch: 22 }, // Reel Maliyet
    { wch: 25 }, // Nominal Bakiye
    { wch: 25 }, // Reel Bakiye
    { wch: 22 }  // Reel Kazanç
  ];

  // --- 7. Save File ---
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Simülasyon Raporu");
  XLSX.writeFile(wb, `Wealth_Growth_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
};
