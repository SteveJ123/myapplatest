import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  AffiliateAuthService,
  AffiliateRegisterResponse,
  PayoutMethod,
  TrafficSource,
} from '../../service/affiliate-auth.service';

@Component({
  selector: 'app-affiliate-register',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './affiliate-register.html',
  styleUrl: './affiliate-register.css',
})
export class AffiliateRegister {
   private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AffiliateAuthService);

  readonly trafficOptions: { value: TrafficSource; label: string }[] = [
    { value: 'instagram', label: 'Instagram' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'blog', label: 'Blog / SEO' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'telegram', label: 'Telegram' },
    { value: 'email', label: 'Email List' },
    { value: 'ads', label: 'Paid Ads' },
    { value: 'other', label: 'Other' },
  ];

  readonly payoutMethods: { value: PayoutMethod; label: string; hint: string }[] = [
    { value: 'upi', label: 'UPI', hint: 'Instant INR settlements' },
    { value: 'bank', label: 'Bank (NEFT/IMPS)', hint: 'Last 4 digits stored for display' },
    // { value: 'paypal', label: 'PayPal', hint: 'International payouts' },
  ];

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly registeredAffiliate = signal<AffiliateRegisterResponse['affiliate'] | null>(null);
  readonly selectedSources = signal<TrafficSource[]>(['instagram']);
  readonly selectedPayoutMethod = signal<PayoutMethod>('upi');
  readonly copiedLink = signal(false);

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    phone: [''],
    companyOrBrand: [''],
    referredByCode: [''],
    websiteOrSocialUrl: [''],
    payoutMethod: ['upi' as PayoutMethod, Validators.required],
    upiId: [''],
    bankAccountHolder: [''],
    bankAccountNumber: [''],
    ifscCode: [''],
    paypalEmail: [''],
    taxIdOrPan: [''],
    acceptTerms: [false, Validators.requiredTrue],
  });

  readonly isBankSelected = computed(() => this.selectedPayoutMethod() === 'bank');
  readonly isUpiSelected = computed(() => this.selectedPayoutMethod() === 'upi');
  readonly isPaypalSelected = computed(() => this.selectedPayoutMethod() === 'paypal');

  ngOnInit(): void {
    const refFromQuery = this.route.snapshot.queryParamMap.get('ref');
    if (refFromQuery) {
      this.form.patchValue({ referredByCode: refFromQuery.trim().toUpperCase() });
    }

    this.form.controls.payoutMethod.valueChanges.subscribe((method) => {
      this.selectedPayoutMethod.set(method);
      this.applyPayoutValidators(method);
    });

    this.applyPayoutValidators(this.form.controls.payoutMethod.value);
  }

  toggleTrafficSource(source: TrafficSource): void {
    const current = new Set(this.selectedSources());
    if (current.has(source)) {
      if (current.size > 1) {
        current.delete(source);
      }
    } else {
      current.add(source);
    }
    this.selectedSources.set([...current]);
  }

  hasTrafficSource(source: TrafficSource): boolean {
    return this.selectedSources().includes(source);
  }

  private applyPayoutValidators(method: PayoutMethod): void {
    const { upiId, bankAccountHolder, bankAccountNumber, ifscCode, paypalEmail } = this.form.controls;

    upiId.clearValidators();
    bankAccountHolder.clearValidators();
    bankAccountNumber.clearValidators();
    ifscCode.clearValidators();
    paypalEmail.clearValidators();

    if (method === 'upi') {
      upiId.setValidators([Validators.required, Validators.pattern(/^[\w.-]+@[\w.-]+$/)]);
    } else if (method === 'bank') {
      bankAccountHolder.setValidators([Validators.required]);
      bankAccountNumber.setValidators([Validators.required, Validators.pattern(/^\d{6,20}$/)]);
      ifscCode.setValidators([Validators.required, Validators.pattern(/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/)]);
    } else if (method === 'paypal') {
      paypalEmail.setValidators([Validators.required, Validators.email]);
    }

    [upiId, bankAccountHolder, bankAccountNumber, ifscCode, paypalEmail].forEach((ctrl) =>
      ctrl.updateValueAndValidity({ emitEvent: false })
    );
  }

  submit(): void {
    this.errorMessage.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.submitting.set(true);

    this.authService
      .register({
        fullName: raw.fullName.trim(),
        email: raw.email.trim().toLowerCase(),
        password: raw.password,
        phone: raw.phone.trim() || undefined,
        companyOrBrand: raw.companyOrBrand.trim() || undefined,
        referredByCode: raw.referredByCode.trim().toUpperCase() || undefined,
        trafficSources: this.selectedSources(),
        websiteOrSocialUrl: raw.websiteOrSocialUrl.trim() || undefined,
        payoutMethod: raw.payoutMethod,
        upiId: raw.upiId.trim().toLowerCase() || undefined,
        bankAccountHolder: raw.bankAccountHolder.trim() || undefined,
        bankAccountNumber: raw.bankAccountNumber.replace(/\D/g, '') || undefined,
        ifscCode: raw.ifscCode.trim().toUpperCase() || undefined,
        paypalEmail: raw.paypalEmail.trim().toLowerCase() || undefined,
        taxIdOrPan: raw.taxIdOrPan.trim().toUpperCase() || undefined,
        acceptTerms: raw.acceptTerms,
      })
      .subscribe({
        next: (res) => {
          localStorage.setItem('affiliate_token', res.token);
          this.registeredAffiliate.set(res.affiliate);
          this.submitting.set(false);
        },
        error: (err) => {
          this.errorMessage.set(
            err?.error?.message || 'Could not complete affiliate registration. Please try again.'
          );
          this.submitting.set(false);
        },
      });
  }

  async copyReferralLink(): Promise<void> {
    const aff = this.registeredAffiliate();
    if (!aff?.referralLink) return;
    await navigator.clipboard.writeText(aff.referralLink);
    this.copiedLink.set(true);
    setTimeout(() => this.copiedLink.set(false), 2000);
  }

  resetRegistration(): void {
    this.registeredAffiliate.set(null);
    this.errorMessage.set(null);
    this.form.reset({
      payoutMethod: 'upi',
      acceptTerms: false,
    });
    this.selectedSources.set(['instagram']);
  }
}
