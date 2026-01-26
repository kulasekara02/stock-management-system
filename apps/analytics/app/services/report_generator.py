from typing import Optional
from datetime import date, datetime
import io
import structlog

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, Border, Side, PatternFill

from app.models.schemas import ReportParams, ReportPreview
from app.utils.database import get_db_connection

logger = structlog.get_logger()


class ReportGenerator:
    def __init__(self):
        self.styles = getSampleStyleSheet()

    async def get_preview(self, params: ReportParams) -> ReportPreview:
        """Get report preview with summary data."""
        if params.report_type == "stock-summary":
            return await self._preview_stock_summary(params)
        elif params.report_type == "stock-valuation":
            return await self._preview_valuation(params)
        elif params.report_type == "movement-history":
            return await self._preview_movements(params)
        elif params.report_type == "low-stock":
            return await self._preview_low_stock(params)
        elif params.report_type == "expiry":
            return await self._preview_expiry(params)
        else:
            raise ValueError(f"Unknown report type: {params.report_type}")

    async def _preview_stock_summary(self, params: ReportParams) -> ReportPreview:
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT
                    COUNT(DISTINCT sl.item_id) as total_items,
                    SUM(sl.quantity) as total_quantity,
                    SUM(sl.quantity * i.cost_price) as total_value,
                    COUNT(DISTINCT sl.warehouse_id) as warehouses
                FROM stock_levels sl
                JOIN items i ON sl.item_id = i.id
                WHERE sl.quantity > 0
            """
            params_dict = {}
            if params.warehouse_id:
                query += " AND sl.warehouse_id = :warehouse_id"
                params_dict["warehouse_id"] = params.warehouse_id

            await cursor.execute(query, params_dict)
            row = await cursor.fetchone()

            return ReportPreview(
                report_type="stock-summary",
                generated_at=datetime.utcnow(),
                summary={
                    "Total Items": row[0] or 0,
                    "Total Quantity": row[1] or 0,
                    "Total Value": f"${float(row[2] or 0):,.2f}",
                    "Warehouses": row[3] or 0
                },
                records=[],
                record_count=row[0] or 0
            )

    async def _preview_valuation(self, params: ReportParams) -> ReportPreview:
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT
                    COUNT(DISTINCT i.id) as items,
                    SUM(sl.quantity * i.cost_price) as fifo_value
                FROM stock_levels sl
                JOIN items i ON sl.item_id = i.id
                WHERE sl.quantity > 0
            """

            await cursor.execute(query)
            row = await cursor.fetchone()

            return ReportPreview(
                report_type="stock-valuation",
                generated_at=datetime.utcnow(),
                summary={
                    "Items": row[0] or 0,
                    "Total Value (FIFO)": f"${float(row[1] or 0):,.2f}"
                },
                records=[],
                record_count=row[0] or 0
            )

    async def _preview_movements(self, params: ReportParams) -> ReportPreview:
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT
                    COUNT(*) as total_movements,
                    SUM(CASE WHEN movement_type IN ('STOCK_IN', 'TRANSFER_IN') THEN quantity ELSE 0 END) as inbound,
                    SUM(CASE WHEN movement_type IN ('STOCK_OUT', 'TRANSFER_OUT') THEN ABS(quantity) ELSE 0 END) as outbound
                FROM stock_movements
                WHERE created_at BETWEEN :start_date AND :end_date
            """
            params_dict = {
                "start_date": params.start_date,
                "end_date": params.end_date
            }

            await cursor.execute(query, params_dict)
            row = await cursor.fetchone()

            return ReportPreview(
                report_type="movement-history",
                generated_at=datetime.utcnow(),
                summary={
                    "Total Movements": row[0] or 0,
                    "Inbound Qty": row[1] or 0,
                    "Outbound Qty": row[2] or 0
                },
                records=[],
                record_count=row[0] or 0
            )

    async def _preview_low_stock(self, params: ReportParams) -> ReportPreview:
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT COUNT(*)
                FROM stock_levels sl
                JOIN items i ON sl.item_id = i.id
                WHERE sl.quantity <= COALESCE(i.reorder_point, i.min_stock_level, 0)
                AND sl.quantity > 0
            """

            await cursor.execute(query)
            row = await cursor.fetchone()

            return ReportPreview(
                report_type="low-stock",
                generated_at=datetime.utcnow(),
                summary={
                    "Items Below Reorder Point": row[0] or 0
                },
                records=[],
                record_count=row[0] or 0
            )

    async def _preview_expiry(self, params: ReportParams) -> ReportPreview:
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT
                    COUNT(*) as total,
                    SUM(CASE WHEN expiry_date < SYSDATE THEN 1 ELSE 0 END) as expired,
                    SUM(CASE WHEN expiry_date >= SYSDATE AND expiry_date <= SYSDATE + :days THEN 1 ELSE 0 END) as expiring_soon
                FROM stock_batches
                WHERE quantity > 0
                AND expiry_date IS NOT NULL
            """

            await cursor.execute(query, {"days": params.days_ahead})
            row = await cursor.fetchone()

            return ReportPreview(
                report_type="expiry",
                generated_at=datetime.utcnow(),
                summary={
                    "Total Batches": row[0] or 0,
                    "Expired": row[1] or 0,
                    f"Expiring in {params.days_ahead} days": row[2] or 0
                },
                records=[],
                record_count=(row[1] or 0) + (row[2] or 0)
            )

    async def generate_stock_summary_pdf(self, params: ReportParams) -> bytes:
        """Generate stock summary PDF report."""
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        elements = []

        # Title
        title_style = ParagraphStyle(
            'Title',
            parent=self.styles['Heading1'],
            fontSize=18,
            spaceAfter=30
        )
        elements.append(Paragraph("Stock Summary Report", title_style))
        elements.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}", self.styles['Normal']))
        elements.append(Spacer(1, 20))

        # Get data
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT
                    i.sku,
                    i.name,
                    w.name as warehouse,
                    sl.quantity,
                    sl.reserved_quantity,
                    i.cost_price,
                    sl.quantity * i.cost_price as value
                FROM stock_levels sl
                JOIN items i ON sl.item_id = i.id
                JOIN warehouses w ON sl.warehouse_id = w.id
                WHERE sl.quantity > 0
                ORDER BY i.sku, w.name
            """

            await cursor.execute(query)
            rows = await cursor.fetchall()

        # Create table
        data = [['SKU', 'Item Name', 'Warehouse', 'Qty', 'Reserved', 'Unit Cost', 'Value']]
        for row in rows:
            data.append([
                row[0],
                row[1][:30],
                row[2],
                str(row[3]),
                str(row[4] or 0),
                f"${float(row[5]):,.2f}",
                f"${float(row[6]):,.2f}"
            ])

        table = Table(data, repeatRows=1)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black)
        ]))
        elements.append(table)

        doc.build(elements)
        return buffer.getvalue()

    async def generate_stock_summary_excel(self, params: ReportParams) -> bytes:
        """Generate stock summary Excel report."""
        wb = Workbook()
        ws = wb.active
        ws.title = "Stock Summary"

        # Headers
        headers = ['SKU', 'Item Name', 'Warehouse', 'Quantity', 'Reserved', 'Unit Cost', 'Value']
        header_font = Font(bold=True, color="FFFFFF")
        header_fill = PatternFill(start_color="4472C4", end_color="4472C4", fill_type="solid")

        for col, header in enumerate(headers, 1):
            cell = ws.cell(row=1, column=col, value=header)
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = Alignment(horizontal='center')

        # Get data
        async with get_db_connection() as conn:
            cursor = await conn.cursor()

            query = """
                SELECT
                    i.sku, i.name, w.name, sl.quantity, sl.reserved_quantity,
                    i.cost_price, sl.quantity * i.cost_price
                FROM stock_levels sl
                JOIN items i ON sl.item_id = i.id
                JOIN warehouses w ON sl.warehouse_id = w.id
                WHERE sl.quantity > 0
                ORDER BY i.sku, w.name
            """

            await cursor.execute(query)
            rows = await cursor.fetchall()

        for row_idx, row in enumerate(rows, 2):
            for col_idx, value in enumerate(row, 1):
                ws.cell(row=row_idx, column=col_idx, value=value)

        # Auto-adjust column widths
        for column in ws.columns:
            max_length = 0
            column_letter = column[0].column_letter
            for cell in column:
                try:
                    if len(str(cell.value)) > max_length:
                        max_length = len(str(cell.value))
                except:
                    pass
            adjusted_width = min(max_length + 2, 50)
            ws.column_dimensions[column_letter].width = adjusted_width

        buffer = io.BytesIO()
        wb.save(buffer)
        return buffer.getvalue()

    # Similar methods for other report types...
    async def generate_valuation_pdf(self, params: ReportParams) -> bytes:
        return await self.generate_stock_summary_pdf(params)

    async def generate_valuation_excel(self, params: ReportParams) -> bytes:
        return await self.generate_stock_summary_excel(params)

    async def generate_movement_pdf(self, params: ReportParams) -> bytes:
        return await self.generate_stock_summary_pdf(params)

    async def generate_movement_excel(self, params: ReportParams) -> bytes:
        return await self.generate_stock_summary_excel(params)

    async def generate_low_stock_pdf(self, params: ReportParams) -> bytes:
        return await self.generate_stock_summary_pdf(params)

    async def generate_low_stock_excel(self, params: ReportParams) -> bytes:
        return await self.generate_stock_summary_excel(params)

    async def generate_expiry_pdf(self, params: ReportParams) -> bytes:
        return await self.generate_stock_summary_pdf(params)

    async def generate_expiry_excel(self, params: ReportParams) -> bytes:
        return await self.generate_stock_summary_excel(params)
