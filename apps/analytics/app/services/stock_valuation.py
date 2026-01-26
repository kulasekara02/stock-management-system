from typing import Optional, List, Dict, Any
from datetime import datetime
from decimal import Decimal
import structlog

from app.models.schemas import ValuationSummary, StockValuationItem
from app.utils.database import get_db_connection

logger = structlog.get_logger()


class StockValuationService:
    """Service for calculating stock valuation using different methods."""

    async def calculate_valuation(
        self,
        warehouse_id: Optional[str] = None,
        method: str = "FIFO"
    ) -> ValuationSummary:
        """Calculate stock valuation using specified method."""
        if method == "FIFO":
            return await self._calculate_fifo(warehouse_id)
        elif method == "FEFO":
            return await self._calculate_fefo(warehouse_id)
        elif method == "WEIGHTED_AVERAGE":
            return await self._calculate_weighted_average(warehouse_id)
        else:
            raise ValueError(f"Unsupported valuation method: {method}")

    async def _calculate_fifo(self, warehouse_id: Optional[str]) -> ValuationSummary:
        """Calculate valuation using First-In-First-Out method."""
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            # Get all stock with batch information
            query = """
                SELECT
                    i.id as item_id,
                    i.sku,
                    i.name,
                    w.id as warehouse_id,
                    w.name as warehouse_name,
                    sb.batch_number,
                    sb.quantity,
                    sb.unit_cost,
                    sb.created_at
                FROM stock_batches sb
                JOIN items i ON sb.item_id = i.id
                JOIN warehouses w ON sb.warehouse_id = w.id
                WHERE sb.quantity > 0
            """
            params = {}

            if warehouse_id:
                query += " AND sb.warehouse_id = :warehouse_id"
                params["warehouse_id"] = warehouse_id

            query += " ORDER BY i.sku, w.name, sb.created_at"

            await cursor.execute(query, params)
            rows = await cursor.fetchall()

            # Group by item and warehouse
            items_dict: Dict[str, StockValuationItem] = {}
            total_quantity = 0
            total_value = Decimal("0")

            for row in rows:
                key = f"{row[0]}_{row[3]}"
                batch_value = Decimal(str(row[6])) * Decimal(str(row[7]))

                if key not in items_dict:
                    items_dict[key] = StockValuationItem(
                        item_id=row[0],
                        sku=row[1],
                        name=row[2],
                        warehouse_id=row[3],
                        warehouse_name=row[4],
                        quantity=0,
                        unit_cost=0,
                        total_value=0,
                        batches=[]
                    )

                items_dict[key].quantity += row[6]
                items_dict[key].total_value += float(batch_value)
                items_dict[key].batches.append({
                    "batch_number": row[5],
                    "quantity": row[6],
                    "unit_cost": float(row[7]),
                    "value": float(batch_value),
                    "created_at": row[8].isoformat() if row[8] else None
                })

                total_quantity += row[6]
                total_value += batch_value

            # Calculate weighted average unit cost for each item
            items = list(items_dict.values())
            for item in items:
                if item.quantity > 0:
                    item.unit_cost = item.total_value / item.quantity

            # Group by warehouse
            by_warehouse = await self._group_by_warehouse(cursor, warehouse_id)

            # Group by category
            by_category = await self._group_by_category(cursor, warehouse_id)

            return ValuationSummary(
                method="FIFO",
                calculated_at=datetime.utcnow(),
                total_items=len(items),
                total_quantity=total_quantity,
                total_value=float(total_value),
                items=items,
                by_warehouse=by_warehouse,
                by_category=by_category
            )

    async def _calculate_fefo(self, warehouse_id: Optional[str]) -> ValuationSummary:
        """Calculate valuation using First-Expiry-First-Out method."""
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT
                    i.id as item_id,
                    i.sku,
                    i.name,
                    w.id as warehouse_id,
                    w.name as warehouse_name,
                    sb.batch_number,
                    sb.quantity,
                    sb.unit_cost,
                    sb.expiry_date
                FROM stock_batches sb
                JOIN items i ON sb.item_id = i.id
                JOIN warehouses w ON sb.warehouse_id = w.id
                WHERE sb.quantity > 0
            """
            params = {}

            if warehouse_id:
                query += " AND sb.warehouse_id = :warehouse_id"
                params["warehouse_id"] = warehouse_id

            query += " ORDER BY i.sku, w.name, sb.expiry_date NULLS LAST"

            await cursor.execute(query, params)
            rows = await cursor.fetchall()

            items_dict: Dict[str, StockValuationItem] = {}
            total_quantity = 0
            total_value = Decimal("0")

            for row in rows:
                key = f"{row[0]}_{row[3]}"
                batch_value = Decimal(str(row[6])) * Decimal(str(row[7]))

                if key not in items_dict:
                    items_dict[key] = StockValuationItem(
                        item_id=row[0],
                        sku=row[1],
                        name=row[2],
                        warehouse_id=row[3],
                        warehouse_name=row[4],
                        quantity=0,
                        unit_cost=0,
                        total_value=0,
                        batches=[]
                    )

                items_dict[key].quantity += row[6]
                items_dict[key].total_value += float(batch_value)
                items_dict[key].batches.append({
                    "batch_number": row[5],
                    "quantity": row[6],
                    "unit_cost": float(row[7]),
                    "value": float(batch_value),
                    "expiry_date": row[8].isoformat() if row[8] else None
                })

                total_quantity += row[6]
                total_value += batch_value

            items = list(items_dict.values())
            for item in items:
                if item.quantity > 0:
                    item.unit_cost = item.total_value / item.quantity

            by_warehouse = await self._group_by_warehouse(cursor, warehouse_id)
            by_category = await self._group_by_category(cursor, warehouse_id)

            return ValuationSummary(
                method="FEFO",
                calculated_at=datetime.utcnow(),
                total_items=len(items),
                total_quantity=total_quantity,
                total_value=float(total_value),
                items=items,
                by_warehouse=by_warehouse,
                by_category=by_category
            )

    async def _calculate_weighted_average(self, warehouse_id: Optional[str]) -> ValuationSummary:
        """Calculate valuation using Weighted Average method."""
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT
                    i.id as item_id,
                    i.sku,
                    i.name,
                    w.id as warehouse_id,
                    w.name as warehouse_name,
                    SUM(sb.quantity) as total_qty,
                    SUM(sb.quantity * sb.unit_cost) as total_cost
                FROM stock_batches sb
                JOIN items i ON sb.item_id = i.id
                JOIN warehouses w ON sb.warehouse_id = w.id
                WHERE sb.quantity > 0
            """
            params = {}

            if warehouse_id:
                query += " AND sb.warehouse_id = :warehouse_id"
                params["warehouse_id"] = warehouse_id

            query += " GROUP BY i.id, i.sku, i.name, w.id, w.name ORDER BY i.sku, w.name"

            await cursor.execute(query, params)
            rows = await cursor.fetchall()

            items = []
            total_quantity = 0
            total_value = Decimal("0")

            for row in rows:
                qty = row[5] or 0
                cost = Decimal(str(row[6] or 0))
                avg_cost = float(cost / qty) if qty > 0 else 0

                items.append(StockValuationItem(
                    item_id=row[0],
                    sku=row[1],
                    name=row[2],
                    warehouse_id=row[3],
                    warehouse_name=row[4],
                    quantity=qty,
                    unit_cost=avg_cost,
                    total_value=float(cost),
                    batches=[]
                ))

                total_quantity += qty
                total_value += cost

            by_warehouse = await self._group_by_warehouse(cursor, warehouse_id)
            by_category = await self._group_by_category(cursor, warehouse_id)

            return ValuationSummary(
                method="WEIGHTED_AVERAGE",
                calculated_at=datetime.utcnow(),
                total_items=len(items),
                total_quantity=total_quantity,
                total_value=float(total_value),
                items=items,
                by_warehouse=by_warehouse,
                by_category=by_category
            )

    async def _group_by_warehouse(self, cursor, warehouse_id: Optional[str]) -> List[Dict[str, Any]]:
        query = """
            SELECT
                w.name,
                COUNT(DISTINCT sb.item_id) as items,
                SUM(sb.quantity) as quantity,
                SUM(sb.quantity * sb.unit_cost) as value
            FROM stock_batches sb
            JOIN warehouses w ON sb.warehouse_id = w.id
            WHERE sb.quantity > 0
        """
        if warehouse_id:
            query += f" AND sb.warehouse_id = '{warehouse_id}'"
        query += " GROUP BY w.name ORDER BY value DESC"

        await cursor.execute(query)
        rows = await cursor.fetchall()

        return [
            {"warehouse": row[0], "items": row[1], "quantity": row[2], "value": float(row[3] or 0)}
            for row in rows
        ]

    async def _group_by_category(self, cursor, warehouse_id: Optional[str]) -> List[Dict[str, Any]]:
        query = """
            SELECT
                COALESCE(c.name, 'Uncategorized') as category,
                COUNT(DISTINCT sb.item_id) as items,
                SUM(sb.quantity) as quantity,
                SUM(sb.quantity * sb.unit_cost) as value
            FROM stock_batches sb
            JOIN items i ON sb.item_id = i.id
            LEFT JOIN categories c ON i.category_id = c.id
            WHERE sb.quantity > 0
        """
        if warehouse_id:
            query += f" AND sb.warehouse_id = '{warehouse_id}'"
        query += " GROUP BY c.name ORDER BY value DESC"

        await cursor.execute(query)
        rows = await cursor.fetchall()

        return [
            {"category": row[0], "items": row[1], "quantity": row[2], "value": float(row[3] or 0)}
            for row in rows
        ]
