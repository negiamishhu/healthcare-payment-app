import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/db/connection';
import Provider from '../../../lib/db/models/Provider';
import Visit from '../../../lib/db/models/Visit';
import { parseVisitsCsv } from '../../../lib/utils/csvParser';

export async function POST(req: NextRequest) {
  try {
    console.log('Upload API called');
    await dbConnect();
    console.log('Database connected');

    // Only accept multipart/form-data
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    console.log(`File received: ${(file as File).name}, size: ${(file as File).size}`);
    const text = await (file as File).text();
    console.log(`File content length: ${text.length}`);
    
    const { validRows, errors } = await parseVisitsCsv(text);
    console.log(`Parsed CSV: ${validRows.length} valid rows, ${errors.length} errors`);

    const rowResults: any[] = [];
    const providersCreated: any[] = [];

    // For each validRow, upsert provider and create visit
    for (const row of validRows) {
      try {
        console.log(`Processing row for provider: ${row['Provider Email ID']}`);
        
        // Upsert provider by providerEmailId
        const provider = await Provider.findOneAndUpdate(
          { providerEmailId: row['Provider Email ID'] },
          {
            $setOnInsert: {
              firstName: row['First Name'],
              lastName: row['Last Name'],
              email: row['Email'],
              providerEmailId: row['Provider Email ID'],
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        
        if (provider.wasNew) {
          providersCreated.push(provider);
          console.log(`Created new provider: ${provider._id}`);
        } else {
          console.log(`Found existing provider: ${provider._id}`);
        }

        // Create visit
        const visit = await Visit.create({
          providerId: provider._id,
          patientName: row['Patient Name'],
          visitDate: new Date(row['Visit Date']),
          task: row['Task'],
          visitRate: Number(row['Visit Rate']),
          surcharge: Number(row['Surcharge']),
          total: Number(row['Total']),
          uploadDate: new Date(),
        });
        
        console.log(`Created visit: ${visit._id} for patient: ${row['Patient Name']}`);
        rowResults.push({ row, status: 'ok' });
      } catch (e: any) {
        console.error(`Error processing row:`, e);
        rowResults.push({ row, status: 'error', message: e.message });
      }
    }

    console.log(`Upload completed: ${rowResults.filter(r => r.status === 'ok').length} successes, ${rowResults.filter(r => r.status !== 'ok').length} failures`);

    return NextResponse.json({
      processed: rowResults.length,
      errors,
      successes: rowResults.filter(r => r.status === 'ok').length,
      failed: rowResults.filter(r => r.status !== 'ok').length,
      providersCreated: providersCreated.length,
      rowResults,
    });
  } catch (error) {
    console.error('Upload API error:', error);
    return NextResponse.json({ 
      error: 'Upload failed', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}
