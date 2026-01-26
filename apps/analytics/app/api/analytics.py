from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional, List
from datetime import date, timedelta
import structlog

from app.models.schemas import (
    StockTrendData,
    CategoryDistribution,
    WarehouseUtilization,
    ForecastResult,
    TopMovingItems
)
from app.services.stock_valuation import StockValuationService
from app.services.forecasting import ForecastingService
from app.utils.auth import get_current_user
from app.utils.database import get_db_connection

router = APIRouter()
logger = structlog.get_logger()


@router.get("/stock-trends")
async def get_stock_trends(
    warehouse_id: Optional[str] = None,
    days: int = Query(30, ge=7, le=365),
    user = Depends(get_current_user)
) -> List[StockTrendData]:
    """Get stock value trends over time."""
    try:
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT
                    TRUNC(created_at) as date,
                    SUM(CASE WHEN movement_type IN ('STOCK_IN', 'TRANSFER_IN', 'OPENING_STOCK') THEN quantity ELSE 0 END) as inbound,
                    SUM(CASE WHEN movement_type IN ('STOCK_OUT', 'TRANSFER_OUT') THEN ABS(quantity) ELSE 0 END) as outbound,
                    SUM(quantity * unit_cost) as value
                FROM stock_movements
                WHERE created_at >= :start_date
            """
            params = {"start_date": date.today() - timedelta(days=days)}

            if warehouse_id:
                query += " AND warehouse_id = :warehouse_id"
                params["warehouse_id"] = warehouse_id

            query += " GROUP BY TRUNC(created_at) ORDER BY date"

            await cursor.execute(query, params)
            rows = await cursor.fetchall()

            return [
                StockTrendData(
                    date=row[0],
                    inbound=row[1] or 0,
                    outbound=row[2] or 0,
                    value=float(row[3] or 0)
                )
                for row in rows
            ]
    except Exception as e:
        logger.error("Failed to get stock trends", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to fetch stock trends")


@router.get("/category-distribution")
async def get_category_distribution(
    warehouse_id: Optional[str] = None,
    user = Depends(get_current_user)
) -> List[CategoryDistribution]:
    """Get stock value distribution by category."""
    try:
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT
                    c.name as category_name,
                    COUNT(DISTINCT sl.item_id) as item_count,
                    SUM(sl.quantity) as total_quantity,
                    SUM(sl.quantity * i.cost_price) as total_value
                FROM stock_levels sl
                JOIN items i ON sl.item_id = i.id
                LEFT JOIN categories c ON i.category_id = c.id
                WHERE sl.quantity > 0
            """
            params = {}

            if warehouse_id:
                query += " AND sl.warehouse_id = :warehouse_id"
                params["warehouse_id"] = warehouse_id

            query += " GROUP BY c.name ORDER BY total_value DESC"

            await cursor.execute(query, params)
            rows = await cursor.fetchall()

            return [
                CategoryDistribution(
                    category=row[0] or "Uncategorized",
                    item_count=row[1],
                    quantity=row[2],
                    value=float(row[3] or 0)
                )
                for row in rows
            ]
    except Exception as e:
        logger.error("Failed to get category distribution", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to fetch category distribution")


@router.get("/warehouse-utilization")
async def get_warehouse_utilization(
    user = Depends(get_current_user)
) -> List[WarehouseUtilization]:
    """Get warehouse utilization metrics."""
    try:
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT
                    w.id,
                    w.name,
                    COUNT(DISTINCT sl.item_id) as unique_items,
                    SUM(sl.quantity) as total_quantity,
                    SUM(sl.quantity * i.cost_price) as total_value,
                    SUM(sl.reserved_quantity) as reserved_quantity
                FROM warehouses w
                LEFT JOIN stock_levels sl ON w.id = sl.warehouse_id
                LEFT JOIN items i ON sl.item_id = i.id
                WHERE w.is_active = 1
                GROUP BY w.id, w.name
                ORDER BY total_value DESC
            """

            await cursor.execute(query)
            rows = await cursor.fetchall()

            return [
                WarehouseUtilization(
                    warehouse_id=row[0],
                    warehouse_name=row[1],
                    unique_items=row[2] or 0,
                    total_quantity=row[3] or 0,
                    total_value=float(row[4] or 0),
                    reserved_quantity=row[5] or 0
                )
                for row in rows
            ]
    except Exception as e:
        logger.error("Failed to get warehouse utilization", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to fetch warehouse utilization")


@router.get("/top-moving-items")
async def get_top_moving_items(
    warehouse_id: Optional[str] = None,
    days: int = Query(30, ge=7, le=365),
    limit: int = Query(10, ge=1, le=50),
    direction: str = Query("out", enum=["in", "out"]),
    user = Depends(get_current_user)
) -> List[TopMovingItems]:
    """Get top moving items by volume."""
    try:
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            movement_types = (
                "('STOCK_IN', 'TRANSFER_IN')" if direction == "in"
                else "('STOCK_OUT', 'TRANSFER_OUT')"
            )

            query = f"""
                SELECT
                    i.id,
                    i.sku,
                    i.name,
                    SUM(ABS(sm.quantity)) as total_quantity,
                    COUNT(*) as movement_count
                FROM stock_movements sm
                JOIN items i ON sm.item_id = i.id
                WHERE sm.created_at >= :start_date
                AND sm.movement_type IN {movement_types}
            """
            params = {"start_date": date.today() - timedelta(days=days)}

            if warehouse_id:
                query += " AND sm.warehouse_id = :warehouse_id"
                params["warehouse_id"] = warehouse_id

            query += f"""
                GROUP BY i.id, i.sku, i.name
                ORDER BY total_quantity DESC
                FETCH FIRST :limit ROWS ONLY
            """
            params["limit"] = limit

            await cursor.execute(query, params)
            rows = await cursor.fetchall()

            return [
                TopMovingItems(
                    item_id=row[0],
                    sku=row[1],
                    name=row[2],
                    total_quantity=row[3],
                    movement_count=row[4]
                )
                for row in rows
            ]
    except Exception as e:
        logger.error("Failed to get top moving items", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to fetch top moving items")


@router.get("/forecast/{item_id}")
async def get_demand_forecast(
    item_id: str,
    warehouse_id: Optional[str] = None,
    days_ahead: int = Query(30, ge=7, le=90),
    user = Depends(get_current_user)
) -> ForecastResult:
    """Get demand forecast for an item."""
    try:
        service = ForecastingService()
        forecast = await service.forecast_demand(
            item_id=item_id,
            warehouse_id=warehouse_id,
            days_ahead=days_ahead
        )
        return forecast
    except Exception as e:
        logger.error("Failed to generate forecast", error=str(e), item_id=item_id)
        raise HTTPException(status_code=500, detail="Failed to generate forecast")


@router.get("/valuation/summary")
async def get_valuation_summary(
    warehouse_id: Optional[str] = None,
    method: str = Query("FIFO", enum=["FIFO", "FEFO", "WEIGHTED_AVERAGE"]),
    user = Depends(get_current_user)
):
    """Get stock valuation summary."""
    try:
        service = StockValuationService()
        summary = await service.calculate_valuation(
            warehouse_id=warehouse_id,
            method=method
        )
        return summary
    except Exception as e:
        logger.error("Failed to calculate valuation", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to calculate valuation")
