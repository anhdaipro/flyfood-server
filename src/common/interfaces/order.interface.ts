 class ItemDto {
  sku_id: string;
  quantity: number;
  price: number;
}
export interface OrderItemsExternal {
    items: ItemDto[];
    source: string;
    warehouse_id: number
}

