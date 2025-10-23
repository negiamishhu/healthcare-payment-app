import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db/connection';
import PaymentSummary from '../../../../lib/db/models/PaymentSummary';
import { generateEmailSubject, generateEmailHTML } from '../../../../lib/email/templates';
import { generatePaymentSummaries } from '../../../../lib/utils/paymentCalc';

interface VisitDetail {
  patientName: string;
  visitDate: Date;
  task: string;
  amount: number;
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const { providerId, periodStart, periodEnd } = await request.json();
    
    console.log(`Email preview requested for provider: ${providerId}, period: ${periodStart} to ${periodEnd}`);
    
    if (!providerId || !periodStart || !periodEnd) {
      return NextResponse.json({ error: 'Provider ID, period start, and end dates are required' }, { status: 400 });
    }

    // First, try to find existing payment summary
    let summary = await PaymentSummary.findOne({
      providerId,
      periodStart: new Date(periodStart),
      periodEnd: new Date(periodEnd)
    });

    // If no summary exists, generate it
    if (!summary) {
      console.log('No payment summary found, generating new one...');
      const summaries = await generatePaymentSummaries(new Date(periodStart), new Date(periodEnd));
      summary = summaries.find(s => s.providerId.toString() === providerId);
      
      if (!summary) {
        console.log(`No payment data found for provider ${providerId} in period ${periodStart} to ${periodEnd}`);
        console.log(`Available summaries: ${summaries.map(s => s.providerId).join(', ')}`);
        return NextResponse.json({ 
          error: 'No payment data found for this provider and period',
          details: `Provider ID: ${providerId}, Period: ${periodStart} to ${periodEnd}`,
          availableProviders: summaries.map(s => s.providerId)
        }, { status: 404 });
      }
    }

    console.log(`Found payment summary: ${summary._id}`);

    // Generate email content
    const emailData = {
      providerName: summary.providerEmail.split('@')[0], // Use email prefix as name
      providerEmail: summary.providerEmail,
      periodStart: new Date(periodStart).toLocaleDateString(),
      periodEnd: new Date(periodEnd).toLocaleDateString(),
      totalVisits: summary.totalVisits,
      totalAmount: summary.totalAmount,
      visitDetails: summary.visitDetails.map((visit: VisitDetail) => ({
        patientName: visit.patientName,
        visitDate: new Date(visit.visitDate).toLocaleDateString(),
        task: visit.task,
        amount: visit.amount
      }))
    };

    const subject = generateEmailSubject(emailData);
    const html = generateEmailHTML(emailData);

    console.log(`Generated email preview for ${summary.providerEmail}`);

    return NextResponse.json({
      subject,
      html,
      providerEmail: summary.providerEmail,
      totalVisits: summary.totalVisits,
      totalAmount: summary.totalAmount,
      visitDetails: emailData.visitDetails
    });
  } catch (error) {
    console.error('Email preview error:', error);
    return NextResponse.json({ 
      error: 'Failed to generate email preview',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
