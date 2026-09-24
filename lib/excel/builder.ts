// =============================================================================
// KBP ENERGY PRIVATE LIMITED — OFFICE OPENXML (.XLSX) WORKBOOK BUILDER
// Pure TypeScript engine producing standard native Excel spreadsheets
// =============================================================================

import { ZipArchive } from "./zip";

export type CellStyle =
  | "header"
  | "text"
  | "currency"
  | "integer"
  | "decimal"
  | "percentage"
  | "date"
  | "total_label"
  | "total_currency"
  | "title"
  | "subtitle";

export interface CellValue {
  v: string | number | boolean | null | undefined;
  f?: string;
  style?: CellStyle;
}

export type RowValue = (CellValue | string | number | null | undefined)[];

export interface SheetOptions {
  freezeHeader?: boolean;
  autoFilter?: boolean;
  columnWidths?: number[];
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getColumnLetter(colIndex: number): string {
  let temp = colIndex;
  let letter = "";
  while (temp >= 0) {
    letter = String.fromCharCode((temp % 26) + 65) + letter;
    temp = Math.floor(temp / 26) - 1;
  }
  return letter;
}

const STYLE_INDEX_MAP: Record<CellStyle, number> = {
  text: 0,
  header: 1,
  currency: 2,
  integer: 3,
  decimal: 4,
  percentage: 5,
  date: 6,
  total_label: 7,
  total_currency: 8,
  title: 9,
  subtitle: 10,
};

export class ExcelSheet {
  public name: string;
  public rows: RowValue[] = [];
  public options: SheetOptions;

  constructor(name: string, options: SheetOptions = {}) {
    this.name = name;
    this.options = {
      freezeHeader: true,
      autoFilter: true,
      ...options,
    };
  }

  public addRow(row: RowValue): void {
    this.rows.push(row);
  }

  public setColumnWidths(widths: number[]): void {
    this.options.columnWidths = widths;
  }

  public toXml(): string {
    let maxCols = 0;
    const rowsXml: string[] = [];

    // Calculate auto column widths if not explicitly provided
    const computedWidths: number[] = this.options.columnWidths
      ? [...this.options.columnWidths]
      : [];

    for (let rIdx = 0; rIdx < this.rows.length; rIdx++) {
      const rowNum = rIdx + 1;
      const row = this.rows[rIdx];
      maxCols = Math.max(maxCols, row.length);
      const cellsXml: string[] = [];

      for (let cIdx = 0; cIdx < row.length; cIdx++) {
        const cellRef = `${getColumnLetter(cIdx)}${rowNum}`;
        const rawCell = row[cIdx];

        let val: any = null;
        let formula: string | undefined = undefined;
        let styleName: CellStyle = "text";

        if (rawCell !== null && typeof rawCell === "object" && "v" in rawCell) {
          val = rawCell.v;
          formula = rawCell.f;
          styleName = rawCell.style || (typeof val === "number" ? "currency" : "text");
        } else {
          val = rawCell;
          if (rIdx === 0 && this.options.freezeHeader) {
            styleName = "header";
          } else if (typeof val === "number") {
            styleName = "currency";
          } else {
            styleName = "text";
          }
        }

        const styleIdx = STYLE_INDEX_MAP[styleName] ?? 0;

        // Track max string lengths for column sizing
        const strVal = val === null || val === undefined ? "" : String(val);
        const approxLen = strVal.length + 3;
        if (!this.options.columnWidths) {
          computedWidths[cIdx] = Math.max(
            computedWidths[cIdx] || 12,
            Math.min(50, Math.max(12, approxLen))
          );
        }

        if (formula) {
          const fXml = `<f>${escapeXml(formula)}</f>`;
          if (typeof val === "number") {
            cellsXml.push(`<c r="${cellRef}" s="${styleIdx}">${fXml}<v>${val}</v></c>`);
          } else {
            cellsXml.push(`<c r="${cellRef}" s="${styleIdx}">${fXml}</c>`);
          }
        } else if (val === null || val === undefined || val === "") {
          cellsXml.push(`<c r="${cellRef}" s="${styleIdx}"/>`);
        } else if (typeof val === "number") {
          cellsXml.push(`<c r="${cellRef}" s="${styleIdx}"><v>${val}</v></c>`);
        } else if (typeof val === "boolean") {
          cellsXml.push(
            `<c r="${cellRef}" t="b" s="${styleIdx}"><v>${val ? 1 : 0}</v></c>`
          );
        } else {
          const escaped = escapeXml(String(val));
          cellsXml.push(
            `<c r="${cellRef}" t="inlineStr" s="${styleIdx}"><is><t>${escaped}</t></is></c>`
          );
        }
      }

      rowsXml.push(`<row r="${rowNum}">${cellsXml.join("")}</row>`);
    }

    // Column widths definitions
    let colsXml = "";
    if (computedWidths.length > 0) {
      const colDefs = computedWidths.map(
        (w, i) =>
          `<col min="${i + 1}" max="${i + 1}" width="${Math.max(
            10,
            w
          )}" customWidth="1"/>`
      );
      colsXml = `<cols>${colDefs.join("")}</cols>`;
    }

    // Sheet Views (Freeze Pane)
    let sheetViewsXml = `<sheetViews><sheetView tabSelected="1" workbookViewId="0">`;
    if (this.options.freezeHeader && this.rows.length > 1) {
      sheetViewsXml += `<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>`;
    }
    sheetViewsXml += `</sheetView></sheetViews>`;

    // AutoFilter definition
    let autoFilterXml = "";
    if (this.options.autoFilter && this.rows.length > 1 && maxCols > 0) {
      const endColLetter = getColumnLetter(maxCols - 1);
      autoFilterXml = `<autoFilter ref="A1:${endColLetter}${this.rows.length}"/>`;
    }

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  ${sheetViewsXml}
  ${colsXml}
  <sheetData>
    ${rowsXml.join("\n    ")}
  </sheetData>
  ${autoFilterXml}
</worksheet>`;
  }
}

export class ExcelWorkbook {
  public sheets: ExcelSheet[] = [];

  public addSheet(name: string, options?: SheetOptions): ExcelSheet {
    // Sanitize sheet name (Max 31 chars, no invalid characters \ / ? * : [ ])
    let cleanName = name.replace(/[\\/?*:[\]]/g, " ").substring(0, 31).trim();
    if (!cleanName) cleanName = `Sheet${this.sheets.length + 1}`;

    const sheet = new ExcelSheet(cleanName, options);
    this.sheets.push(sheet);
    return sheet;
  }

  private getStylesXml(): string {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="5">
    <numFmt numFmtId="164" formatCode="[$₹-en-IN] #,##0.00;[Red]-[$₹-en-IN] #,##0.00;&quot;-&quot;"/>
    <numFmt numFmtId="165" formatCode="#,##0"/>
    <numFmt numFmtId="166" formatCode="#,##0.00"/>
    <numFmt numFmtId="167" formatCode="0.0%"/>
    <numFmt numFmtId="168" formatCode="yyyy-mm-dd"/>
  </numFmts>
  <fonts count="5">
    <font><sz val="10.5"/><name val="Calibri"/><color rgb="FF1E293B"/></font>
    <font><b/><sz val="10.5"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10.5"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="14"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><i/><sz val="10"/><color rgb="FF64748B"/><name val="Calibri"/></font>
  </fonts>
  <fills count="5">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0F172A"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFE2E8F0"/></left>
      <right style="thin"><color rgb="FFE2E8F0"/></right>
      <top style="thin"><color rgb="FFE2E8F0"/></top>
      <bottom style="thin"><color rgb="FFE2E8F0"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="11">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="167" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="168" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="center"/></xf>
    <xf numFmtId="164" fontId="2" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1"><alignment vertical="center"/></xf>
  </cellXfs>
</styleSheet>`;
  }

  public toBuffer(): Buffer {
    const zip = new ZipArchive();

    // 1. [Content_Types].xml
    const sheetOverrides = this.sheets
      .map(
        (_, i) =>
          `<Override PartName="/xl/worksheets/sheet${
            i + 1
          }.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
      )
      .join("");

    zip.addFile(
      "[Content_Types].xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${sheetOverrides}
</Types>`
    );

    // 2. _rels/.rels
    zip.addFile(
      "_rels/.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
    );

    // 3. xl/_rels/workbook.xml.rels
    const sheetRelationships = this.sheets
      .map(
        (_, i) =>
          `<Relationship Id="rId${
            i + 1
          }" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${
            i + 1
          }.xml"/>`
      )
      .join("");

    zip.addFile(
      "xl/_rels/workbook.xml.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  ${sheetRelationships}
</Relationships>`
    );

    // 4. xl/workbook.xml
    const sheetEntries = this.sheets
      .map(
        (s, i) =>
          `<sheet name="${escapeXml(s.name)}" sheetId="${i + 1}" r:id="rId${
            i + 1
          }"/>`
      )
      .join("");

    zip.addFile(
      "xl/workbook.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${sheetEntries}
  </sheets>
</workbook>`
    );

    // 5. xl/styles.xml
    zip.addFile("xl/styles.xml", this.getStylesXml());

    // 6. xl/worksheets/sheetN.xml
    this.sheets.forEach((sheet, i) => {
      zip.addFile(`xl/worksheets/sheet${i + 1}.xml`, sheet.toXml());
    });

    return zip.toBuffer();
  }
}
