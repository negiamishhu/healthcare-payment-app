interface EmailTemplateData {
  providerName: string;
  providerEmail: string;
  periodStart: string;
  periodEnd: string;
  totalVisits: number;
  totalAmount: number;
  visitDetails: Array<{
    patientName: string;
    visitDate: string;
    task: string;
    amount: number;
  }>;
}

export function generateEmailSubject(data: EmailTemplateData): string {
  return `Payment Summary for ${data.periodStart} - ${data.periodEnd}`;
}

export function generateEmailHTML(data: EmailTemplateData): string {
  const visitRows = data.visitDetails.map(visit => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">${visit.patientName}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">${visit.visitDate}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">${visit.task}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">$${visit.amount.toFixed(2)}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Payment Summary</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .summary { background-color: #e3f2fd; padding: 15px; border-radius: 8px; margin: 20px 0; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background-color: #f5f5f5; padding: 12px 8px; text-align: left; font-weight: bold; }
        td { padding: 8px; border-bottom: 1px solid #ddd; }
        .total { font-weight: bold; font-size: 1.1em; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 0.9em; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Healthcare Payment Summary</h1>
          <p>Dear ${data.providerName},</p>
          <p>Your payment summary for the period <strong>${data.periodStart}</strong> to <strong>${data.periodEnd}</strong>:</p>
        </div>

        <div class="summary">
          <h3>Payment Summary</h3>
          <p><strong>Total Visits:</strong> ${data.totalVisits}</p>
          <p><strong>Total Amount:</strong> $${data.totalAmount.toFixed(2)}</p>
        </div>

        <h3>Visit Details</h3>
        <table>
          <thead>
            <tr>
              <th>Patient Name</th>
              <th>Date</th>
              <th>Task</th>
              <th style="text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${visitRows}
          </tbody>
        </table>

        <div class="summary">
          <h3>Final Summary</h3>
          <p><strong>Total Visits:</strong> ${data.totalVisits}</p>
          <p class="total"><strong>Total Amount:</strong> $${data.totalAmount.toFixed(2)}</p>
        </div>

        <div class="footer">
          <p>This is an automated payment summary. If you have any questions, please contact our support team.</p>
          <p>Thank you for your service.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function generateEmailText(data: EmailTemplateData): string {
  const visitDetails = data.visitDetails.map(visit => 
    `  ${visit.patientName} | ${visit.visitDate} | ${visit.task} | $${visit.amount.toFixed(2)}`
  ).join('\n');

  return `
Dear ${data.providerName},

Your payment summary for ${data.periodStart} - ${data.periodEnd}:

Visit Details:
${visitDetails}

Total Visits: ${data.totalVisits}
Total Amount: $${data.totalAmount.toFixed(2)}

Thank you for your service.

This is an automated payment summary. If you have any questions, please contact our support team.
  `.trim();
}

