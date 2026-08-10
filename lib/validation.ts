export interface CheckoutFormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+()\-\s]{7,20}$/;

export function validateCheckoutForm(data: CheckoutFormData): Partial<Record<keyof CheckoutFormData, string>> {
  const errors: Partial<Record<keyof CheckoutFormData, string>> = {};

  if (!data.fullName.trim()) errors.fullName = "Full name is required.";
  if (!EMAIL_PATTERN.test(data.email.trim())) errors.email = "Enter a valid email address.";
  if (!PHONE_PATTERN.test(data.phone.trim())) errors.phone = "Enter a valid phone number.";
  if (!data.address.trim()) errors.address = "Shipping address is required.";
  if (!data.city.trim()) errors.city = "City is required.";
  if (!data.state.trim()) errors.state = "State is required.";
  if (!data.postalCode.trim()) errors.postalCode = "Postal code is required.";
  if (!data.country.trim()) errors.country = "Country is required.";

  return errors;
}
