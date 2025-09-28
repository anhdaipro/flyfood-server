export interface ProductSkuInventoryType{
    product_sku_id: number;
    product_id: number;
    quantity: number;
    unit_id: number
}
export interface ProductSkuInventoryWarehouseType extends ProductSkuInventoryType{
   warehouse_id: number
}