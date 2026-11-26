import { ALL_FIELDS } from '../experiment/records';

/**
 * Exportação estruturada (RF13).
 * - CSV padrão: vírgula como separador e ponto decimal (R, Python, SPSS, Google Planilhas).
 * - CSV Excel pt-BR: ponto e vírgula e vírgula decimal, para abrir direto no Excel em português.
 * - JSON: os mesmos registros, com tipos preservados.
 */

function cell(value, { sep, decimalComma }) {
  if (value === null || value === undefined) return '';
  let text;
  if (typeof value === 'number') {
    text = decimalComma ? String(value).replace('.', ',') : String(value);
  } else if (typeof value === 'boolean') {
    text = value ? '1' : '0';
  } else {
    text = String(value);
  }
  if (text.includes(sep) || text.includes('"') || text.includes('\n')) {
    text = `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function toCSV(records, { excel = false } = {}) {
  const opts = { sep: excel ? ';' : ',', decimalComma: excel };
  const lines = [ALL_FIELDS.join(opts.sep)];
  records.forEach((r) => lines.push(ALL_FIELDS.map((f) => cell(r[f], opts)).join(opts.sep)));
  return `﻿${lines.join('\r\n')}\r\n`; // BOM para acentos no Excel
}

export function toJSON(records) {
  return JSON.stringify(records, null, 2);
}

export function download(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function fileStamp(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}-${p(date.getHours())}${p(date.getMinutes())}`;
}
