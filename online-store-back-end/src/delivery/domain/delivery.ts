export interface Delivery {
    id: string;
    transactionId: string;
    city: string;
    region: string;
    status: string;
}

export type DeliveryError = 'DELIVERY_NOT_FOUND' | 'DELIVERIES_UNAVAILABLE';