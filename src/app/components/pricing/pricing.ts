import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

interface PricingPlan {
  id: string;
  name: string;
  image: string;
  badge?: string;
  price: string;
  billingPeriod: string;
  commission: string;
  commissionSubtext: string;
  features: string[];
  isPopular?: boolean;
}

@Component({
  selector: 'app-pricing',
  imports: [CommonModule],
  templateUrl: './pricing.html',
  styleUrl: './pricing.css',
})
export class Pricing {
  plans: PricingPlan[] = [
    {
      id: 'basic',
      name: 'Basic',
      price: 'Zero',
      image: 'planning-strategy.png',
      billingPeriod: 'Fixed Fee',
      commission: '10%',
      commissionSubtext: 'commissions (including Indian Payment Gateway)*',
      features: [
        'Manage up to 200 students.',
        'Create attractive landing pages using 3 ready-made designs',
        'Upload and store course videos, images, and other media files up to 20 GB',
        'Add and manage your team members',
        'Track student activity, course performance, and other important statistics',        
        'Send automated WhatsApp messages and broadcast messages',
        'Send up to 10 email credits per user and set up automated emails',
        'Create an online store to showcase and sell your courses or products',
        'Provide certificates to students and keep your platform secure',
        'Get access to the SunFlower Networks community',        
        'Access the Path feature to organize and guide students through their learning journey'
      ]
    },
    {
      id: 'pro',
      name: 'Pro',
      image: 'premier-pro.png',
      price: '₹5,000',
      billingPeriod: '+GST /month',
      commission: '+ 5.5%',
      commissionSubtext: 'commissions (including Indian Payment Gateway)*',
      features: [
        'Includes all features available in the Basic Plan +',
        'Add as many students as you need, with no student limit',
        'Upload and store unlimited course videos, images, and other media',
        'Automatically manage and process refund requests',
        'Offer selected courses or products for free using discount coupons',
        'Send up to 50,000 emails every month for promotions, updates, and announcements',
        'Get access to premium landing page designs',
        'Create and design your own certificates for students',
        'Add countdown timers to create urgency for offers, promotions, or course registrations'
      ],
      isPopular: true
    },
    {
      id: 'advanced',
      name: 'Advanced',
      image: 'high-quality.png',
      price: '₹15,000',
      billingPeriod: '+GST /month',
      commission: '+ 3.5%',
      commissionSubtext: 'commissions (including Indian Payment Gateway)*',
      features: [
        'Includes all features available in the Pro Plan +',        
        'Upload and share different types of media, such as videos, images, and documents',        
        'Allow people to promote your courses and earn commissions for successful referrals',
        'Motivate students with rewards, points, badges, and achievements',        
        'Host live online classes and webinars for up to 500 participants',
        'Offer additional courses or products to customers while they are making a purchase',
        'Add additional users to your platform, such as team members or administrators'
      ]
    },
    {
      id: 'ultimate',
      name: 'Ultimate',
      image: 'info-box4.png',
      badge: 'AI-Verse Stack Included',
      price: '₹30,000',
      billingPeriod: '+GST /month',
      commission: 'Zero Commissions',
      commissionSubtext: '(lowest Indian gateway charge: 1.5 %)*',
      features: [
        'Includes all features available in the Advanced Plan +',
        // ' AI',
        'Theme AI',
        'AI Funnel Builder',
        'AI App Builder',
        '1000 AI Credits',
        'Customer Success Manager'
      ]
    }
  ];

  onSelectPlan(planId: string) {
    console.log(`Selected plan: ${planId}`);
    // Handle navigation or modal opening logic here
  }
}
