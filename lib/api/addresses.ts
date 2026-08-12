import { apiFetch } from "@/lib/api/client";

export interface Address {
  _id: string;
  name: string;
  mobile: string;
  house: string;
  street: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  isDefault: boolean;
}

export interface AddressInput {
  name: string;
  mobile: string;
  house: string;
  street: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  isDefault?: boolean;
}

export async function getAddresses(): Promise<Address[]> {
  const data = await apiFetch<{ addresses: Address[] }>("/api/addresses");
  return data.addresses;
}

export async function createAddress(input: AddressInput): Promise<Address[]> {
  const data = await apiFetch<{ addresses: Address[] }>("/api/addresses", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.addresses;
}

export async function updateAddress(id: string, input: Partial<AddressInput>): Promise<Address[]> {
  const data = await apiFetch<{ addresses: Address[] }>(`/api/addresses/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return data.addresses;
}

export async function deleteAddress(id: string): Promise<Address[]> {
  const data = await apiFetch<{ addresses: Address[] }>(`/api/addresses/${id}`, { method: "DELETE" });
  return data.addresses;
}
