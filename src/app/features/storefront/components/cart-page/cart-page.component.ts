import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { STORE_INFO } from '../../../../core/config/store-info.config';
import { NotificationService } from '../../../../core/services/notification.service';
import {
  CreateOrderPayload,
  DeliveryMode,
  OrderRecord,
  PaymentPreference,
} from '../../models/cycle.model';
import { CartService } from '../../services/cart.service';
import { CycleService } from '../../services/cycle.service';

@Component({
  selector: 'app-cart-page',
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
  ],
  templateUrl: './cart-page.component.html',
  styleUrl: './cart-page.component.scss',
})
export class CartPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly cycleService = inject(CycleService);
  private readonly notification = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);
  readonly cartService = inject(CartService);

  readonly items = this.cartService.items;
  readonly subtotalInr = this.cartService.subtotalInr;
  readonly savingsInr = this.cartService.totalSavingsInr;
  readonly isEmpty = this.cartService.isEmpty;

  readonly deliveryMode = signal<DeliveryMode>('Showroom Pickup');
  readonly isSubmitting = signal<boolean>(false);
  readonly confirmedOrder = signal<OrderRecord | null>(null);

  readonly deliveryFeeInr = computed(() =>
    this.deliveryMode() === 'Home Delivery' ? 499 : 0
  );
  readonly grandTotalInr = computed(
    () => this.subtotalInr() + this.deliveryFeeInr()
  );

  readonly checkoutForm = this.fb.nonNullable.group({
    customerName: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+]?[\d\s-]{8,15}$/)]],
    email: ['', [Validators.required, Validators.email]],
    deliveryMode: this.fb.nonNullable.control<DeliveryMode>('Showroom Pickup'),
    address: [STORE_INFO.fullAddress],
    paymentPreference: this.fb.nonNullable.control<PaymentPreference>('Pay at Showroom'),
    notes: [''],
  });

  constructor() {
    this.checkoutForm.controls.deliveryMode.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((mode) => {
        this.deliveryMode.set(mode);
        const addr = this.checkoutForm.controls.address;
        if (mode === 'Home Delivery') {
          addr.setValidators([Validators.required, Validators.minLength(8)]);
          if (addr.value.startsWith('No.1-D.D.D.C')) {
            addr.setValue('');
          }
        } else {
          addr.clearValidators();
          addr.setValue(STORE_INFO.fullAddress);
        }
        addr.updateValueAndValidity();
      });
  }

  increment(key: string, currentQty: number): void {
    this.cartService.updateQuantity(key, currentQty + 1);
  }

  decrement(key: string, currentQty: number): void {
    this.cartService.updateQuantity(key, currentQty - 1);
  }

  remove(key: string): void {
    this.cartService.removeItem(key);
    this.notification.info('Item removed from cart.');
  }

  submitOrder(): void {
    if (this.isEmpty() || this.isSubmitting()) {
      return;
    }

    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      this.notification.error('Please fill in your contact details to place the inquiry.');
      return;
    }

    const raw = this.checkoutForm.getRawValue();
    const payload: CreateOrderPayload = {
      customerName: raw.customerName.trim(),
      phone: raw.phone.trim(),
      email: raw.email.trim(),
      deliveryMode: raw.deliveryMode,
      address: raw.address.trim() || STORE_INFO.fullAddress,
      paymentPreference: raw.paymentPreference,
      notes: raw.notes.trim(),
      items: this.items().map((item) => ({
        cycleId: item.cycleId,
        name: item.name,
        frameSize: item.frameSize,
        colorName: item.colorName,
        quantity: item.quantity,
        unitPriceInr: item.unitPriceInr,
      })),
    };

    this.isSubmitting.set(true);
    this.cycleService
      .createOrder(payload)
      .pipe(
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (record) => {
          this.confirmedOrder.set(record);
          this.cartService.clear();
          this.notification.success(`Order inquiry ${record.orderRef} confirmed!`);
        },
        error: () => {
          this.notification.error('Could not submit your inquiry. Please try again.');
        },
      });
  }
}
