import Papa from 'papaparse';

interface VisitCsvRow {
  'Last Name': string;
  'First Name': string;
  'Email': string;
  'Provider Email ID': string;
  'Patient Name': string;
  'Visit Date': string;
  'Task': string;
  'Visit Rate': string;
  'Surcharge': string;
  'Total': string;
  [key: string]: string;
}

export type CsvParseResult = {
  validRows: VisitCsvRow[];
  errors: Array<{ row: number; message: string }>;
};

export async function parseVisitsCsv(csvText: string): Promise<CsvParseResult> {
  return new Promise(resolve => {
    const validRows: VisitCsvRow[] = [];
    const errors: Array<{ row: number; message: string }> = [];
    Papa.parse<VisitCsvRow>(csvText, {
      header: true,
      skipEmptyLines: true,
      complete: results => {
        (results.data as VisitCsvRow[]).forEach((row, idx) => {
          // Basic validation rules:
          if (!row['Provider Email ID'] || !row['Visit Date'] || !row['Total']) {
            errors.push({ row: idx + 2, message: 'Missing required fields' });
            return;
          }
          // Check that all numbers are valid
          const visitRate = Number(row['Visit Rate']);
          const surcharge = Number(row['Surcharge']);
          const total = Number(row['Total']);
          if (isNaN(visitRate) || isNaN(surcharge) || isNaN(total)) {
            errors.push({ row: idx + 2, message: 'Invalid number format' });
            return;
          }
          // Check that visit date is a valid date
          if (isNaN(Date.parse(row['Visit Date']))) {
            errors.push({ row: idx + 2, message: 'Invalid date format' });
            return;
          }
          validRows.push(row);
        });
        resolve({ validRows, errors });
      },
      error: (err: Error) => {
        errors.push({ row: 0, message: err.message });
        resolve({ validRows, errors });
      }
    });
  });
}

