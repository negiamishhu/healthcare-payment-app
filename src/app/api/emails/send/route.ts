import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db/connection';
import PaymentSummary from '../../../../lib/db/models/PaymentSummary';
import { sendEmail } from '../../../../lib/email/sender';
import { generateEmailSubject, generateEmailHTML, generateEmailText } from '../../../../lib/email/templates';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const { providerIds, periodStart, periodEnd, forceResend = false } = await request.json();
    
    if (!providerIds || !Array.isArray(providerIds) || providerIds.length === 0) {
      return NextResponse.json({ error: 'Provider IDs are required' }, { status: 400 });
    }

    if (!periodStart || !periodEnd) {
      return NextResponse.json({ error: 'Period start and end dates are required' }, { status: 400 });
    }

    const results = [];
    let sentCount = 0;
    let errorCount = 0;

    for (const providerId of providerIds) {
      try {
        // Find the payment summary
        const summary = await PaymentSummary.findOne({
          _id: providerId,
          periodStart: new Date(periodStart),
          periodEnd: new Date(periodEnd)
        });

        if (!summary) {
          results.push({
            providerId,
            success: false,
            error: 'Payment summary not found'
          });
          errorCount++;
          continue;
        }

        // Check if email was already sent (unless forceResend is true)
        if (summary.emailSent && !forceResend) {
          results.push({
            providerId,
            success: false,
            error: 'Email already sent'
          });
          errorCount++;
          continue;
        }

        // Generate email content
        const emailData = {
          providerName: summary.providerEmail.split('@')[0],
          providerEmail: summary.providerEmail,
          periodStart: new Date(periodStart).toLocaleDateString(),
          periodEnd: new Date(periodEnd).toLocaleDateString(),
          totalVisits: summary.totalVisits,
          totalAmount: summary.totalAmount,
          visitDetails: summary.visitDetails.map((visit: { patientName: string; visitDate: string; task: string; amount: number }) => ({
            patientName: visit.patientName,
            visitDate: new Date(visit.visitDate).toLocaleDateString(),
            task: visit.task,
            amount: visit.amount
          }))
        };

        const subject = generateEmailSubject(emailData);
        const html = generateEmailHTML(emailData);
        const text = generateEmailText(emailData);

        // Send email
        const emailResult = await sendEmail(
          summary.providerEmail,
          subject,
          html,
          text
        );

        if (emailResult.success) {
          // Update payment summary
          await PaymentSummary.findByIdAndUpdate(summary._id, {
            emailSent: true,
            emailSentAt: new Date()
          });

          results.push({
            providerId,
            success: true,
            messageId: emailResult.messageId
          });
          sentCount++;
        } else {
          results.push({
            providerId,
            success: false,
            error: emailResult.error || 'Failed to send email'
          });
          errorCount++;
        }
      } catch (error: unknown) {
        results.push({
          providerId,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        errorCount++;
      }
    }

    return NextResponse.json({
      message: `Email sending completed. Sent: ${sentCount}, Errors: ${errorCount}`,
      sent: sentCount,
      errors: errorCount,
      results
    });
  } catch (error) {
    console.error('Email sending error:', error);
    return NextResponse.json({ error: 'Failed to send emails' }, { status: 500 });
  }
}

