from typing import List, Dict, Any
from datetime import datetime
import io

from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, Border, Side, PatternFill, NamedStyle
from openpyxl.utils import get_column_letter
import structlog

logger = structlog.get_logger()


class ExcelGenerator:
    """Utility class for generating Excel reports."""

    def __init__(self):
        self.workbook = Workbook()
        self._setup_styles()

    def _setup_styles(self):
        """Set up common styles."""
        # Header style
        self.header_style = NamedStyle(name="header")
        self.header_style.font = Font(bold=True, color="FFFFFF", size=11)
        self.header_style.fill = PatternFill(start_color="4472C4", end_color="4472C4", fill_type="solid")
        self.header_style.alignment = Alignment(horizontal="center", vertical="center")
        self.header_style.border = Border(
            left=Side(style="thin"),
            right=Side(style="thin"),
            top=Side(style="thin"),
            bottom=Side(style="thin")
        )

        # Data style
        self.data_style = NamedStyle(name="data")
        self.data_style.alignment = Alignment(vertical="center")
        self.data_style.border = Border(
            left=Side(style="thin"),
            right=Side(style="thin"),
            top=Side(style="thin"),
            bottom=Side(style="thin")
        )

        # Currency style
        self.currency_style = NamedStyle(name="currency")
        self.currency_style.number_format = "$#,##0.00"
        self.currency_style.alignment = Alignment(horizontal="right", vertical="center")
        self.currency_style.border = Border(
            left=Side(style="thin"),
            right=Side(style="thin"),
            top=Side(style="thin"),
            bottom=Side(style="thin")
        )

        # Date style
        self.date_style = NamedStyle(name="date")
        self.date_style.number_format = "YYYY-MM-DD"
        self.date_style.alignment = Alignment(horizontal="center", vertical="center")
        self.date_style.border = Border(
            left=Side(style="thin"),
            right=Side(style="thin"),
            top=Side(style="thin"),
            bottom=Side(style="thin")
        )

    def create_sheet(
        self,
        name: str,
        headers: List[str],
        data: List[Dict[str, Any]],
        column_types: Dict[str, str] = None
    ) -> None:
        """
        Create a worksheet with data.

        Args:
            name: Sheet name
            headers: Column headers
            data: List of dictionaries containing row data
            column_types: Dict mapping column names to types ('currency', 'date', 'number')
        """
        if name == "Sheet":
            ws = self.workbook.active
            ws.title = name
        else:
            ws = self.workbook.create_sheet(title=name)

        column_types = column_types or {}

        # Write headers
        for col, header in enumerate(headers, 1):
            cell = ws.cell(row=1, column=col, value=header)
            cell.font = Font(bold=True, color="FFFFFF")
            cell.fill = PatternFill(start_color="4472C4", end_color="4472C4", fill_type="solid")
            cell.alignment = Alignment(horizontal="center", vertical="center")
            cell.border = Border(
                left=Side(style="thin"),
                right=Side(style="thin"),
                top=Side(style="thin"),
                bottom=Side(style="thin")
            )

        # Write data
        for row_idx, row_data in enumerate(data, 2):
            for col_idx, header in enumerate(headers, 1):
                # Get the key from header (convert to snake_case)
                key = header.lower().replace(" ", "_")
                value = row_data.get(key, row_data.get(header, ""))

                cell = ws.cell(row=row_idx, column=col_idx, value=value)
                cell.border = Border(
                    left=Side(style="thin"),
                    right=Side(style="thin"),
                    top=Side(style="thin"),
                    bottom=Side(style="thin")
                )

                # Apply type-specific formatting
                col_type = column_types.get(header)
                if col_type == "currency":
                    cell.number_format = "$#,##0.00"
                    cell.alignment = Alignment(horizontal="right")
                elif col_type == "date":
                    cell.number_format = "YYYY-MM-DD"
                    cell.alignment = Alignment(horizontal="center")
                elif col_type == "number":
                    cell.alignment = Alignment(horizontal="right")

        # Auto-adjust column widths
        for col in range(1, len(headers) + 1):
            max_length = 0
            column_letter = get_column_letter(col)

            for row in range(1, len(data) + 2):
                cell = ws.cell(row=row, column=col)
                try:
                    if cell.value:
                        max_length = max(max_length, len(str(cell.value)))
                except:
                    pass

            adjusted_width = min(max_length + 2, 50)
            ws.column_dimensions[column_letter].width = adjusted_width

        # Freeze header row
        ws.freeze_panes = "A2"

    def add_summary_sheet(
        self,
        name: str,
        title: str,
        summary_data: Dict[str, Any],
        generated_at: datetime = None
    ) -> None:
        """Add a summary sheet with key metrics."""
        ws = self.workbook.create_sheet(title=name, index=0)

        # Title
        ws.merge_cells("A1:D1")
        title_cell = ws.cell(row=1, column=1, value=title)
        title_cell.font = Font(bold=True, size=16)
        title_cell.alignment = Alignment(horizontal="center")

        # Generated timestamp
        ws.cell(row=2, column=1, value="Generated:")
        ws.cell(row=2, column=2, value=(generated_at or datetime.utcnow()).strftime("%Y-%m-%d %H:%M:%S"))

        # Summary metrics
        row = 4
        for label, value in summary_data.items():
            ws.cell(row=row, column=1, value=label).font = Font(bold=True)
            ws.cell(row=row, column=2, value=value)
            row += 1

        # Adjust column widths
        ws.column_dimensions["A"].width = 25
        ws.column_dimensions["B"].width = 20

    def save_to_bytes(self) -> bytes:
        """Save workbook to bytes buffer."""
        buffer = io.BytesIO()
        self.workbook.save(buffer)
        buffer.seek(0)
        return buffer.getvalue()

    def save_to_file(self, filepath: str) -> None:
        """Save workbook to file."""
        self.workbook.save(filepath)
