export interface UserAddress {
  id: string;
  userId: string;
  fullAddress: string;
  city: string;
  country: string;
  updatedAt: string;
}

export interface UpsertUserAddressRequest {
  fullAddress: string;
  city: string;
  country: string;
}
