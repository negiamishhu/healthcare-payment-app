import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db/connection';
import Provider from '../../../lib/db/models/Provider';
import Visit from '../../../lib/db/models/Visit';

export async function GET() {
  try {
    await dbConnect();
    
    const providers = await Provider.find();
    const visits = await Visit.find();
    
    return NextResponse.json({
      providers: providers.length,
      visits: visits.length,
      providerDetails: providers.map(p => ({
        id: p._id,
        name: `${p.firstName} ${p.lastName}`,
        email: p.email,
        providerEmailId: p.providerEmailId
      })),
      visitDetails: visits.map(v => ({
        id: v._id,
        patientName: v.patientName,
        visitDate: v.visitDate,
        total: v.total,
        providerId: v.providerId
      }))
    });
  } catch (error) {
    console.error('Test data error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch test data',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

