export interface Customer {
    id: string;
    fullName: string;
    email: string;
    phone: string;
}

export type NewCustomer = Omit<Customer, 'id'>;
export type CustomerError = 'CUSTOMER_NOT_FOUND' | 'CUSTOMERS_UNAVAILABLE';