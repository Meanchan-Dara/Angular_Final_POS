import { Gender, PaymentMethod, Role, SaleStatus } from '@app/models';

// Khmer words for the fixed values that the backend sends in English

export const ROLE_LABELS: Record<Role, string> = {
  Admin: 'អ្នកគ្រប់គ្រងប្រព័ន្ធ',
  Manager: 'អ្នកគ្រប់គ្រងហាង',
  Cashier: 'អ្នកគិតលុយ',
};

export const GENDER_LABELS: Record<Gender, string> = {
  Male: 'ប្រុស',
  Female: 'ស្រី',
  Other: 'ផ្សេងៗ',
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  Cash: 'សាច់ប្រាក់',
  KHQR: 'KHQR',
  Card: 'កាត',
};

export const STATUS_LABELS: Record<SaleStatus, string> = {
  Completed: 'បានបញ្ចប់',
  Cancelled: 'បានលុបចោល',
};
