import * as XLSX from 'xlsx';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// Configura o worker do PDF.js via CDN compatível com a versão instalada
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/**
 * Limpa e normaliza uma lista bruta de nomes de alunos.
 * Remove linhas vazias, numerações iniciais (ex: "1. ", "01 - "), e duplicatas.
 */
function normalizeStudentList(rawLines) {
  const seen = new Set();
  const result = [];

  for (const line of rawLines) {
    const cleaned = String(line || '')
      .replace(/^\s*\d+[\s.)-]+/, '') // remove numeração inicial tipo "1. " ou "01 - "
      .trim();

    if (!cleaned || cleaned.length < 2) continue;
    // Ignora cabeçalhos comuns
    const lower = cleaned.toLowerCase();
    if (['nome', 'aluno', 'alunos', 'estudante', 'estudantes', 'lista de alunos'].includes(lower)) {
      continue;
    }

    if (!seen.has(lower)) {
      seen.add(lower);
      result.push(cleaned);
    }
  }

  return result;
}

/**
 * Extrai nomes de alunos a partir de um arquivo (.txt, .csv, .xlsx, .xls, .docx, .pdf).
 * @param {File} file
 * @returns {Promise<string[]>}
 */
export async function parseStudentsFromFile(file) {
  const ext = file.name.split('.').pop()?.toLowerCase();

  if (ext === 'txt' || ext === 'csv') {
    const text = await file.text();
    const lines = text.split(/\r?\n/).map((l) => l.split(/[;,]/)[0]);
    return normalizeStudentList(lines);
  }

  if (ext === 'xlsx' || ext === 'xls') {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
    const lines = rows.map((row) => row?.[0]).filter(Boolean);
    return normalizeStudentList(lines);
  }

  if (ext === 'docx') {
    const buffer = await file.arrayBuffer();
    const { value } = await mammoth.extractRawText({ arrayBuffer: buffer });
    const lines = value.split(/\r?\n/);
    return normalizeStudentList(lines);
  }

  if (ext === 'pdf') {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const allLines = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items.map((item) => item.str).join('\n');
      allLines.push(...pageText.split(/\r?\n/));
    }

    return normalizeStudentList(allLines);
  }

  throw new Error(`Formato não suportado: .${ext}. Use .txt, .csv, .xlsx, .docx ou .pdf.`);
}
