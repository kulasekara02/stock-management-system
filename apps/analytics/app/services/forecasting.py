from typing import Optional, List
from datetime import date, datetime, timedelta
import numpy as np
import structlog

from app.models.schemas import ForecastResult, ForecastDataPoint
from app.utils.database import get_db_connection

logger = structlog.get_logger()


class ForecastingService:
    """Service for demand forecasting using statistical methods."""

    async def forecast_demand(
        self,
        item_id: str,
        warehouse_id: Optional[str] = None,
        days_ahead: int = 30
    ) -> ForecastResult:
        """
        Forecast demand for an item using historical data.
        Uses simple moving average with trend adjustment.
        """
        # Get historical demand data
        history = await self._get_demand_history(item_id, warehouse_id, days=90)

        if not history or len(history) < 7:
            # Not enough data for meaningful forecast
            return ForecastResult(
                item_id=item_id,
                warehouse_id=warehouse_id,
                forecast_period_days=days_ahead,
                generated_at=datetime.utcnow(),
                historical_avg_daily_demand=0,
                predicted_total_demand=0,
                recommended_reorder_qty=0,
                forecast_data=[]
            )

        # Calculate daily demand from historical movements
        daily_demand = self._calculate_daily_demand(history)

        # Calculate moving average and trend
        avg_demand = np.mean(daily_demand) if daily_demand else 0
        std_demand = np.std(daily_demand) if len(daily_demand) > 1 else avg_demand * 0.2

        # Simple trend calculation (compare recent vs older periods)
        if len(daily_demand) >= 14:
            recent_avg = np.mean(daily_demand[-7:])
            older_avg = np.mean(daily_demand[-14:-7])
            trend = (recent_avg - older_avg) / 7 if older_avg > 0 else 0
        else:
            trend = 0

        # Generate forecast data points
        forecast_data = []
        start_date = date.today()

        for day in range(1, days_ahead + 1):
            forecast_date = start_date + timedelta(days=day)

            # Apply trend adjustment
            predicted = max(0, avg_demand + (trend * day))

            # Calculate confidence bounds (95% confidence interval)
            z_score = 1.96
            lower = max(0, predicted - z_score * std_demand)
            upper = predicted + z_score * std_demand

            forecast_data.append(ForecastDataPoint(
                date=forecast_date,
                predicted_demand=round(predicted, 2),
                lower_bound=round(lower, 2),
                upper_bound=round(upper, 2)
            ))

        # Calculate totals
        predicted_total = sum(fp.predicted_demand for fp in forecast_data)

        # Get current stock and reorder point
        current_stock, reorder_point = await self._get_stock_info(item_id, warehouse_id)

        # Calculate recommended reorder quantity
        safety_stock = std_demand * 7  # 7 days safety stock
        recommended_reorder = max(0, int(predicted_total + safety_stock - current_stock))

        return ForecastResult(
            item_id=item_id,
            warehouse_id=warehouse_id,
            forecast_period_days=days_ahead,
            generated_at=datetime.utcnow(),
            historical_avg_daily_demand=round(avg_demand, 2),
            predicted_total_demand=round(predicted_total, 2),
            recommended_reorder_qty=recommended_reorder,
            forecast_data=forecast_data
        )

    async def _get_demand_history(
        self,
        item_id: str,
        warehouse_id: Optional[str],
        days: int
    ) -> List[dict]:
        """Get historical demand (outbound movements) for an item."""
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT
                    TRUNC(created_at) as movement_date,
                    SUM(ABS(quantity)) as daily_qty
                FROM stock_movements
                WHERE item_id = :item_id
                AND movement_type IN ('STOCK_OUT', 'TRANSFER_OUT')
                AND created_at >= SYSDATE - :days
            """
            params = {"item_id": item_id, "days": days}

            if warehouse_id:
                query += " AND warehouse_id = :warehouse_id"
                params["warehouse_id"] = warehouse_id

            query += " GROUP BY TRUNC(created_at) ORDER BY movement_date"

            await cursor.execute(query, params)
            rows = await cursor.fetchall()

            return [{"date": row[0], "quantity": row[1]} for row in rows]

    def _calculate_daily_demand(self, history: List[dict]) -> List[float]:
        """
        Convert sparse historical data to daily demand values.
        Fill in zero demand for days with no movements.
        """
        if not history:
            return []

        # Create a complete date range
        start_date = history[0]["date"]
        end_date = history[-1]["date"]

        # Convert history to dict for easy lookup
        demand_by_date = {h["date"]: h["quantity"] for h in history}

        # Generate daily values
        daily_values = []
        current_date = start_date
        while current_date <= end_date:
            daily_values.append(float(demand_by_date.get(current_date, 0)))
            current_date += timedelta(days=1)

        return daily_values

    async def _get_stock_info(
        self,
        item_id: str,
        warehouse_id: Optional[str]
    ) -> tuple:
        """Get current stock level and reorder point for an item."""
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            if warehouse_id:
                query = """
                    SELECT sl.quantity, i.reorder_point
                    FROM stock_levels sl
                    JOIN items i ON sl.item_id = i.id
                    WHERE sl.item_id = :item_id
                    AND sl.warehouse_id = :warehouse_id
                """
                params = {"item_id": item_id, "warehouse_id": warehouse_id}
            else:
                query = """
                    SELECT SUM(sl.quantity), MAX(i.reorder_point)
                    FROM stock_levels sl
                    JOIN items i ON sl.item_id = i.id
                    WHERE sl.item_id = :item_id
                """
                params = {"item_id": item_id}

            await cursor.execute(query, params)
            row = await cursor.fetchone()

            if row:
                return (row[0] or 0, row[1] or 0)
            return (0, 0)
