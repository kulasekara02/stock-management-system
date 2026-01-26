from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import date, datetime


class ReportParams(BaseModel):
    report_type: str
    warehouse_id: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    format: str = "PDF"
    days_ahead: int = 30


class ReportPreview(BaseModel):
    report_type: str
    generated_at: datetime
    summary: Dict[str, Any]
    records: List[Dict[str, Any]]
    record_count: int


class StockTrendData(BaseModel):
    date: date
    inbound: int
    outbound: int
    value: float


class CategoryDistribution(BaseModel):
    category: str
    item_count: int
    quantity: int
    value: float


class WarehouseUtilization(BaseModel):
    warehouse_id: str
    warehouse_name: str
    unique_items: int
    total_quantity: int
    total_value: float
    reserved_quantity: int


class TopMovingItems(BaseModel):
    item_id: str
    sku: str
    name: str
    total_quantity: int
    movement_count: int


class ForecastDataPoint(BaseModel):
    date: date
    predicted_demand: float
    lower_bound: float
    upper_bound: float


class ForecastResult(BaseModel):
    item_id: str
    warehouse_id: Optional[str]
    forecast_period_days: int
    generated_at: datetime
    historical_avg_daily_demand: float
    predicted_total_demand: float
    recommended_reorder_qty: int
    forecast_data: List[ForecastDataPoint]


class StockValuationItem(BaseModel):
    item_id: str
    sku: str
    name: str
    warehouse_id: str
    warehouse_name: str
    quantity: int
    unit_cost: float
    total_value: float
    batches: List[Dict[str, Any]]


class ValuationSummary(BaseModel):
    method: str
    calculated_at: datetime
    total_items: int
    total_quantity: int
    total_value: float
    items: List[StockValuationItem]
    by_warehouse: List[Dict[str, Any]]
    by_category: List[Dict[str, Any]]


class UserInfo(BaseModel):
    id: str
    username: str
    email: str
    role: str
    warehouse_id: Optional[str] = None
