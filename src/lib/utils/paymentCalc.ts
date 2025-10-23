import Visit from '../db/models/Visit';
import PaymentSummary from '../db/models/PaymentSummary';

export interface BiWeeklyPeriod {
  start: Date;
  end: Date;
  label: string;
}

export interface PaymentCalculation {
  providerId: string;
  providerEmail: string;
  periodStart: Date;
  periodEnd: Date;
  totalVisits: number;
  totalAmount: number;
  visitDetails: Array<{
    patientName: string;
    visitDate: Date;
    task: string;
    amount: number;
  }>;
}

/**
 * Calculate bi-weekly periods for a given year
 * Periods start on January 1st and are 14 days each
 */
export function calculateBiWeeklyPeriods(year: number): BiWeeklyPeriod[] {
  const periods: BiWeeklyPeriod[] = [];
  const startOfYear = new Date(year, 0, 1); // January 1st
  
  for (let i = 0; i < 26; i++) { // 26 bi-weekly periods in a year
    const periodStart = new Date(startOfYear);
    periodStart.setDate(startOfYear.getDate() + (i * 14));
    
    const periodEnd = new Date(periodStart);
    periodEnd.setDate(periodStart.getDate() + 13);
    
    // Don't go beyond the year
    if (periodStart.getFullYear() > year) break;
    
    periods.push({
      start: periodStart,
      end: periodEnd,
      label: `Period ${i + 1} (${periodStart.toLocaleDateString()} - ${periodEnd.toLocaleDateString()})`
    });
  }
  
  return periods;
}

/**
 * Get the bi-weekly period for a given date
 */
export function getBiWeeklyPeriod(date: Date): BiWeeklyPeriod {
  const year = date.getFullYear();
  const periods = calculateBiWeeklyPeriods(year);
  
  for (const period of periods) {
    if (date >= period.start && date <= period.end) {
      return period;
    }
  }
  
  // If date is beyond all periods, return the last period
  return periods[periods.length - 1];
}

/**
 * Calculate payment summaries for all providers in a given period
 */
export async function calculatePaymentSummaries(
  periodStart: Date, 
  periodEnd: Date
): Promise<PaymentCalculation[]> {
  try {
    // Get all visits in the period
    const visits = await Visit.find({
      visitDate: {
        $gte: periodStart,
        $lte: periodEnd
      }
    }).populate('providerId');

    console.log(`Found ${visits.length} visits in period ${periodStart.toISOString()} to ${periodEnd.toISOString()}`);

    if (visits.length === 0) {
      return [];
    }

    // Group visits by provider
    const providerGroups = new Map<string, typeof visits>();
    
    visits.forEach(visit => {
      const providerId = visit.providerId._id.toString();
      if (!providerGroups.has(providerId)) {
        providerGroups.set(providerId, []);
      }
      providerGroups.get(providerId)!.push(visit);
    });

    console.log(`Grouped into ${providerGroups.size} providers`);

    // Calculate totals for each provider
    const calculations: PaymentCalculation[] = [];
    
    for (const [providerId, providerVisits] of providerGroups) {
      const provider = providerVisits[0].providerId;
      const totalVisits = providerVisits.length;
      const totalAmount = providerVisits.reduce((sum, visit) => sum + visit.total, 0);
      
      const visitDetails = providerVisits.map(visit => ({
        patientName: visit.patientName,
        visitDate: visit.visitDate,
        task: visit.task,
        amount: visit.total
      }));

      calculations.push({
        providerId,
        providerEmail: provider.email,
        periodStart,
        periodEnd,
        totalVisits,
        totalAmount,
        visitDetails
      });
    }

    console.log(`Generated ${calculations.length} payment calculations`);
    return calculations;
  } catch (error) {
    console.error('Error in calculatePaymentSummaries:', error);
    throw error;
  }
}

/**
 * Generate or retrieve payment summaries for a period
 */
export async function generatePaymentSummaries(
  periodStart: Date, 
  periodEnd: Date
): Promise<Array<{
  id: string;
  providerId: string;
  providerEmail: string;
  totalVisits: number;
  totalAmount: number;
  emailSent: boolean;
  emailSentAt?: Date;
  visitDetails: Array<{
    patientName: string;
    visitDate: Date;
    task: string;
    amount: number;
  }>;
}>> {
  // Check if summaries already exist for this exact period
  const existingSummaries = await PaymentSummary.find({
    periodStart,
    periodEnd
  });

  if (existingSummaries.length > 0) {
    return existingSummaries;
  }

  // If no exact match, check if we can aggregate existing summaries
  // that fall within this period
  const overlappingSummaries = await PaymentSummary.find({
    $or: [
      // Summaries that start within our period
      {
        periodStart: { $gte: periodStart, $lte: periodEnd }
      },
      // Summaries that end within our period
      {
        periodEnd: { $gte: periodStart, $lte: periodEnd }
      },
      // Summaries that contain our period
      {
        periodStart: { $lte: periodStart },
        periodEnd: { $gte: periodEnd }
      }
    ]
  });

  if (overlappingSummaries.length > 0) {
    // Group by provider and aggregate the overlapping summaries
    const providerGroups = new Map<string, typeof overlappingSummaries>();
    
    overlappingSummaries.forEach(summary => {
      const providerId = summary.providerId.toString();
      if (!providerGroups.has(providerId)) {
        providerGroups.set(providerId, []);
      }
      providerGroups.get(providerId)!.push(summary);
    });

    // Create aggregated summaries
    const aggregatedSummaries = Array.from(providerGroups.entries()).map(([providerId, summaries]) => {
      const allVisitDetails = summaries.flatMap(s => s.visitDetails);
      
      // Filter visit details to only include visits within our period
      const filteredVisitDetails = allVisitDetails.filter(visit => {
        const visitDate = new Date(visit.visitDate);
        return visitDate >= periodStart && visitDate <= periodEnd;
      });

      return {
        _id: summaries[0]._id, // Use first summary's ID
        providerId,
        providerEmail: summaries[0].providerEmail,
        periodStart,
        periodEnd,
        totalVisits: filteredVisitDetails.length,
        totalAmount: filteredVisitDetails.reduce((sum, visit) => sum + visit.amount, 0),
        visitDetails: filteredVisitDetails,
        emailSent: summaries.some(s => s.emailSent),
        emailSentAt: summaries.find(s => s.emailSent)?.emailSentAt || null,
        createdAt: summaries[0].createdAt
      };
    });

    return aggregatedSummaries.map(summary => ({
      id: summary._id.toString(),
      providerId: summary.providerId,
      providerEmail: summary.providerEmail,
      totalVisits: summary.totalVisits,
      totalAmount: summary.totalAmount,
      emailSent: summary.emailSent,
      emailSentAt: summary.emailSentAt,
      visitDetails: summary.visitDetails
    }));
  }

  // If no overlapping summaries, calculate new ones
  const calculations = await calculatePaymentSummaries(periodStart, periodEnd);
  
  // Create PaymentSummary documents
  const summaries = await Promise.all(
    calculations.map(calc => 
      PaymentSummary.create({
        providerId: calc.providerId,
        providerEmail: calc.providerEmail,
        periodStart: calc.periodStart,
        periodEnd: calc.periodEnd,
        totalVisits: calc.totalVisits,
        totalAmount: calc.totalAmount,
        visitDetails: calc.visitDetails,
        emailSent: false
      })
    )
  );

  return summaries.map(summary => ({
    id: summary._id.toString(),
    providerId: summary.providerId,
    providerEmail: summary.providerEmail,
    totalVisits: summary.totalVisits,
    totalAmount: summary.totalAmount,
    emailSent: summary.emailSent,
    emailSentAt: summary.emailSentAt,
    visitDetails: summary.visitDetails
  }));
}

export async function getAvailableBiWeeklyPeriods(): Promise<BiWeeklyPeriod[]> {
  // Find the earliest and latest visit in DB
  const earliestVisit = await Visit.findOne().sort({ visitDate: 1 });
  const latestVisit = await Visit.findOne().sort({ visitDate: -1 });
  if (!earliestVisit || !latestVisit) return [];
  const startYear = earliestVisit.visitDate.getFullYear();
  const endYear = latestVisit.visitDate.getFullYear();
  let periods: BiWeeklyPeriod[] = [];
  for (let year = startYear; year <= endYear; year++) {
    periods = periods.concat(calculateBiWeeklyPeriods(year));
  }
  // Only keep periods overlapping at least some data
  return periods.filter(
    p => p.end >= earliestVisit.visitDate && p.start <= latestVisit.visitDate
  );
}
