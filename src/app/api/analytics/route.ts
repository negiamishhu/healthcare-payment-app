import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db/connection';
import Visit from '../../../lib/db/models/Visit';
import PaymentSummary from '../../../lib/db/models/PaymentSummary';
import Provider from '../../../lib/db/models/Provider';

export async function GET() {
  try {
    await dbConnect();
    
    // Ensure all models are registered
    console.log('Analytics API: Database connected');
    
    // Explicitly check if Provider model is registered
    const mongoose = require('mongoose');
    if (!mongoose.models.Provider) {
      console.log('Provider model not found, importing...');
      require('../../../lib/db/models/Provider');
    }

    // Get all visits with provider data
    const visits = await Visit.find({})
      .populate('providerId')
      .sort({ visitDate: 1 });

    if (visits.length === 0) {
      return NextResponse.json({
        totalPayments: 0,
        totalVisits: 0,
        averagePayment: 0,
        topProviders: [],
        monthlyData: [],
        providerData: []
      });
    }

    // Calculate total metrics
    const totalPayments = visits.reduce((sum, visit) => sum + visit.total, 0);
    const totalVisits = visits.length;
    const averagePayment = totalPayments / totalVisits;

    // Group by provider
    const providerGroups = new Map<string, any[]>();
    visits.forEach(visit => {
      const providerId = visit.providerId._id.toString();
      if (!providerGroups.has(providerId)) {
        providerGroups.set(providerId, []);
      }
      providerGroups.get(providerId)!.push(visit);
    });

    // Calculate provider metrics
    const providerData = Array.from(providerGroups.entries()).map(([providerId, providerVisits]) => {
      const provider = providerVisits[0].providerId;
      const totalAmount = providerVisits.reduce((sum, visit) => sum + visit.total, 0);
      const totalVisits = providerVisits.length;
      const averageAmount = totalAmount / totalVisits;

      return {
        providerEmail: provider.email,
        totalAmount,
        totalVisits,
        averageAmount
      };
    });

    // Sort providers by total amount
    const topProviders = providerData
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 10);

    // Group by month for historical data
    const monthlyGroups = new Map<string, any[]>();
    visits.forEach(visit => {
      const month = new Date(visit.visitDate).toISOString().substring(0, 7); // YYYY-MM
      if (!monthlyGroups.has(month)) {
        monthlyGroups.set(month, []);
      }
      monthlyGroups.get(month)!.push(visit);
    });

    // Calculate monthly data
    const monthlyData = Array.from(monthlyGroups.entries())
      .map(([month, monthVisits]) => {
        const totalAmount = monthVisits.reduce((sum, visit) => sum + visit.total, 0);
        const totalVisits = monthVisits.length;

        return {
          month: new Date(month + '-01').toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short' 
          }),
          totalAmount,
          totalVisits
        };
      })
      .sort((a, b) => a.month.localeCompare(b.month));

    console.log(`Analytics: ${totalVisits} visits, $${totalPayments.toFixed(2)} total, ${providerData.length} providers`);

    return NextResponse.json({
      totalPayments,
      totalVisits,
      averagePayment,
      topProviders,
      monthlyData,
      providerData
    });
  } catch (error) {
    console.error('Analytics API error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch analytics data',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

