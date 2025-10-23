import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/db/connection';
import PaymentSummary from '../../../lib/db/models/PaymentSummary';
import { generatePaymentSummaries, getAvailableBiWeeklyPeriods } from '../../../lib/utils/paymentCalc';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('start');
    const endDate = searchParams.get('end');
    
    console.log(`Payment API called with dates: ${startDate} to ${endDate}`);
    
    if (!startDate || !endDate) {
      return NextResponse.json({ error: 'Start and end dates are required' }, { status: 400 });
    }

    const periodStart = new Date(startDate);
    const periodEnd = new Date(endDate);
    
    console.log(`Processing period: ${periodStart.toISOString()} to ${periodEnd.toISOString()}`);
    
    // Generate payment summaries for the period
    const summaries = await generatePaymentSummaries(periodStart, periodEnd);
    
    console.log(`Generated ${summaries.length} payment summaries`);
    console.log('Summary details:', summaries.map(s => ({
      providerEmail: s.providerEmail,
      totalVisits: s.totalVisits,
      totalAmount: s.totalAmount,
      emailSent: s.emailSent
    })));
    
    return NextResponse.json({
      periodStart: periodStart.toISOString(),
      periodEnd: periodEnd.toISOString(),
      summaries: summaries.map(summary => ({
        id: summary._id,
        providerId: summary.providerId,
        providerEmail: summary.providerEmail,
        totalVisits: summary.totalVisits,
        totalAmount: summary.totalAmount,
        emailSent: summary.emailSent,
        emailSentAt: summary.emailSentAt,
        visitDetails: summary.visitDetails
      }))
    });
  } catch (error) {
    console.error('Payment summaries error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch payment summaries',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// Endpoint: /api/payments/periods
export async function GET_PERIODS() {
  try {
    await dbConnect();
    const periods = await getAvailableBiWeeklyPeriods();
    return NextResponse.json(
      periods.map(p => ({
        start: p.start,
        end: p.end,
        label: p.label
      }))
    );
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get bi-weekly periods' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const { periodStart, periodEnd } = await request.json();
    
    if (!periodStart || !periodEnd) {
      return NextResponse.json({ error: 'Period start and end dates are required' }, { status: 400 });
    }

    const startDate = new Date(periodStart);
    const endDate = new Date(periodEnd);
    
    // Generate payment summaries for the period
    const summaries = await generatePaymentSummaries(startDate, endDate);
    
    return NextResponse.json({
      message: 'Payment summaries generated successfully',
      count: summaries.length,
      summaries: summaries.map(summary => ({
        id: summary._id,
        providerId: summary.providerId,
        providerEmail: summary.providerEmail,
        totalVisits: summary.totalVisits,
        totalAmount: summary.totalAmount,
        emailSent: summary.emailSent
      }))
    });
  } catch (error) {
    console.error('Generate payment summaries error:', error);
    return NextResponse.json({ error: 'Failed to generate payment summaries' }, { status: 500 });
  }
}
