import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type PayoutMethod = 'upi' | 'bank' | 'paypal';

export type TrafficSource =
  | 'instagram'
  | 'youtube'
  | 'blog'
  | 'whatsapp'
  | 'telegram'
  | 'email'
  | 'ads'
  | 'other';

export interface AffiliateRegisterPayload {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  companyOrBrand?: string;
  referredByCode?: string;
  trafficSources: TrafficSource[];
  websiteOrSocialUrl?: string;
  payoutMethod: PayoutMethod;
  upiId?: string;
  bankAccountHolder?: string;
  bankAccountNumber?: string;
  ifscCode?: string;
  paypalEmail?: string;
  taxIdOrPan?: string;
  acceptTerms: boolean;
}

export interface AffiliateRegisterResponse {
  message: string;
  token: string;
  affiliate: {
    id: number;
    fullName: string;
    email: string;
    referralCode: string;
    referralLink: string;
    commissionRatePercent: number;
    tier: string;
    status: 'pending' | 'active' | 'suspended' | 'rejected';
    payoutDetails: {
      method: PayoutMethod;
      upiId: string;
      bankAccountHolder: string;
      bankAccountLast4: string;
      ifscCode: string;
      paypalEmail: string;
      taxIdOrPan: string;
      minimumPayoutInr: number;
    };
  };
}

@Injectable({ providedIn: 'root' })
export class AffiliateAuthService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = 'http://localhost:5000/api/auth';

  register(payload: AffiliateRegisterPayload): Observable<AffiliateRegisterResponse> {
    return this.http.post<AffiliateRegisterResponse>(`${this.apiBase}/register`, payload);
  }
}
