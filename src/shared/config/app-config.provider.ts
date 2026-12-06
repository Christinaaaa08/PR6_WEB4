export const STORE_CONFIG = "STORE_CONFIG"

export interface StoreConfig {
    storeName: string
    defaultCurrency: string
    taxPercent: number
}

export const StoreConfigProvider = {
    provide: STORE_CONFIG,
    useValue: {
        storeName: "БудМаркет: матеріали для будівництва",
        defaultCurrency: "UAH",
        taxPercent: 20
    }
}
